/**
 * Prettier plugin that sorts Tailwind CSS classes in static `class="…"`
 * attributes of HTML and Angular templates.
 *
 * Classes without a variant keep the official Tailwind order. Every class
 * with a variant (`sm:`, `hover:`, …) follows directly the class it adapts,
 * i.e. the class without variant that sets the same CSS properties:
 *
 *   `p-1 text-white sm:p-4 hover:text-primary`
 *   → `p-1 sm:p-4 text-white hover:text-primary`
 *
 * A variant class without such a partner is placed where its class without
 * the variant would be in the official order.
 *
 * Option `tailwindStylesheet`: path to the Tailwind v4 stylesheet, relative
 * to the Prettier config file.
 */
import { readFile, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

import * as prettier from 'prettier';
import { parsers as htmlParsers } from 'prettier/plugins/html';
import { __unstable__loadDesignSystem } from 'tailwindcss';

const require = createRequire(import.meta.url);

/**
 * Design systems by stylesheet path, with the stylesheet's modification time
 * they were loaded from; loading one takes a while. An IDE keeps Prettier
 * running, so a changed stylesheet is loaded again and a failed load is not
 * kept.
 */
const designSystems = new Map();

export const options = {
  tailwindStylesheet: {
    type: 'string',
    category: 'Tailwind CSS',
    description: 'Path to the Tailwind CSS v4 stylesheet',
  },
};

export const parsers = {
  html: withSortedClasses(htmlParsers.html),
  angular: withSortedClasses(htmlParsers.angular),
};

function withSortedClasses(parser) {
  return {
    ...parser,
    async parse(text, parserOptions) {
      const ast = await parser.parse(text, parserOptions);
      const design = await getDesignSystemOrWarn(parserOptions);
      if (design) {
        sortClassAttributes(ast, design);
      }
      return ast;
    },
  };
}

/** Warnings already shown, so a broken stylesheet is reported only once. */
const shownWarnings = new Set();

/**
 * A stylesheet that cannot be loaded must not stop Prettier: the file is
 * still formatted, only its classes stay unsorted.
 */
async function getDesignSystemOrWarn(parserOptions) {
  try {
    return await getDesignSystem(parserOptions);
  } catch (error) {
    const message = `[tailwind-class-order] Classes are not sorted: ${error.message}`;
    if (!shownWarnings.has(message)) {
      shownWarnings.add(message);
      console.warn(message);
    }
    return undefined;
  }
}

async function getDesignSystem(parserOptions) {
  const stylesheet = parserOptions.tailwindStylesheet;
  if (!stylesheet) {
    return undefined;
  }
  const stylesheetPath = path.isAbsolute(stylesheet)
    ? stylesheet
    : path.resolve(await getConfigDir(parserOptions.filepath), stylesheet);

  const { mtimeMs } = await stat(stylesheetPath);
  const cached = designSystems.get(stylesheetPath);
  if (cached?.mtimeMs === mtimeMs) {
    return cached.designSystem;
  }

  const entry = { mtimeMs, designSystem: loadDesignSystem(stylesheetPath) };
  designSystems.set(stylesheetPath, entry);
  entry.designSystem.catch(() => {
    if (designSystems.get(stylesheetPath) === entry) {
      designSystems.delete(stylesheetPath);
    }
  });
  return entry.designSystem;
}

async function getConfigDir(filepath) {
  const configFile = filepath
    ? await prettier.resolveConfigFile(filepath)
    : undefined;
  return configFile ? path.dirname(configFile) : process.cwd();
}

async function loadDesignSystem(stylesheetPath) {
  const css = await readFile(stylesheetPath, 'utf8');
  return __unstable__loadDesignSystem(css, {
    base: path.dirname(stylesheetPath),
    loadStylesheet: loadImportedStylesheet,
    loadModule: async (id) => {
      throw new Error(`@plugin and @config are not supported ("${id}").`);
    },
  });
}

/**
 * Loads `@import`s of the stylesheet: Tailwind itself and relative files.
 * Other packages (e.g. icon fonts) cannot add utilities, so they stay empty.
 */
async function loadImportedStylesheet(id, base) {
  let file;
  if (id === 'tailwindcss' || id.startsWith('tailwindcss/')) {
    file = require.resolve(
      id === 'tailwindcss' ? 'tailwindcss/index.css' : id,
      {
        paths: [base, import.meta.dirname],
      },
    );
  } else if (id.startsWith('.')) {
    file = path.resolve(base, id);
  } else {
    return { path: id, base, content: '' };
  }
  return {
    path: file,
    base: path.dirname(file),
    content: await readFile(file, 'utf8'),
  };
}

function sortClassAttributes(node, design) {
  for (const attr of node.attrs ?? []) {
    if (
      attr.name === 'class' &&
      typeof attr.value === 'string' &&
      !attr.value.includes('{{')
    ) {
      attr.value = sortClasses(attr.value, design);
    }
  }
  for (const child of node.children ?? []) {
    sortClassAttributes(child, design);
  }
}

export function sortClasses(value, design) {
  const classes = [...new Set(value.split(/\s+/).filter(Boolean))];
  if (classes.length < 2) {
    return classes.join(' ');
  }

  const official = officialOrder(classes, design);
  const plain = official.filter(([name]) => getBase(name) === name);
  const variants = official.filter(([name]) => getBase(name) !== name);

  // Tailwind's order values are only comparable within one call.
  const ranks = new Map(
    design.getClassOrder([
      ...new Set([...classes.map(getBase), ...plain.map(([name]) => name)]),
    ]),
  );

  // Index of the plain class each variant class follows; -1 = before all.
  const plainProperties = plain.map(([name]) => getProperties(name, design));
  const followers = plain.map(() => []);
  const leading = [];
  for (const [name] of variants) {
    const anchor = findAnchor(
      getBase(name),
      plain,
      plainProperties,
      ranks,
      design,
    );
    (anchor === -1 ? leading : followers[anchor]).push(name);
  }

  return [
    ...leading,
    ...plain.flatMap(([name], index) => [name, ...followers[index]]),
  ].join(' ');
}

/** Official Tailwind order: unknown classes first, otherwise stable. */
function officialOrder(classes, design) {
  return design
    .getClassOrder(classes)
    .map((entry, index) => [...entry, index])
    .sort(([, a, ia], [, b, ib]) => {
      if (a === b) return ia - ib;
      if (a === null) return -1;
      if (b === null) return 1;
      return a < b ? -1 : 1;
    });
}

function findAnchor(base, plain, plainProperties, ranks, design) {
  const properties = getProperties(base, design);
  if (properties) {
    const partner = plainProperties.indexOf(properties);
    if (partner !== -1) {
      return partner;
    }
  }

  const order = ranks.get(base);
  if (order === null) {
    return -1;
  }
  let anchor = -1;
  plain.forEach(([name], index) => {
    const plainOrder = ranks.get(name);
    if (plainOrder !== null && plainOrder <= order) {
      anchor = index;
    }
  });
  return anchor;
}

/** The class without its variants: `sm:hover:p-4` → `p-4`. */
function getBase(name) {
  let depth = 0;
  for (let i = name.length - 1; i >= 0; i--) {
    const char = name[i];
    if (char === ']' || char === ')') depth++;
    else if (char === '[' || char === '(') depth--;
    else if (char === ':' && depth === 0) return name.slice(i + 1);
  }
  return name;
}

/**
 * The CSS properties a class sets, as a comparable key. Tailwind's `--tw-*`
 * variables count too: they tell apart utilities that share a property,
 * e.g. `translate-x-*`/`translate-y-*` (`translate`) or `shadow-*`/`ring-*`
 * (`box-shadow`). `@property` rules are left out.
 */
function getProperties(name, design) {
  const [css] = design.candidatesToCss([name]);
  if (!css) {
    return undefined;
  }
  const properties = new Set();
  const declarations = css.replace(/@property[^{]*\{[^}]*\}/g, '');
  for (const [, property] of declarations.matchAll(
    /(?:^|[{;\s])(-?-?[a-zA-Z][\w-]*)\s*:(?!:)[^;{}]*;/g,
  )) {
    properties.add(property);
  }
  return properties.size ? [...properties].sort().join(',') : undefined;
}
