// Checks that every app's translation files are complete.
//
// Reads the translation files listed under `i18n.locales` in each app's
// project.json and fails if any unit is still untranslated: no or empty
// <target>, or a state that marks it as not yet translated (new units that
// `extract-i18n` added, or units whose source text changed).
//
// It only checks the files as they are: whether they match the texts in the
// code is checked by CI (extract-i18n must not change them).
// Run it through `pnpm check-i18n-translations`.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const UNTRANSLATED_STATES = new Set([
  'new',
  'needs-translation',
  'needs-adaptation',
  'needs-l10n',
  'initial',
]);

const root = process.cwd();
const appsDir = join(root, 'apps');
const problems = [];
let checkedFiles = 0;

for (const app of readdirSync(appsDir)) {
  const projectFile = join(appsDir, app, 'project.json');
  if (!existsSync(projectFile)) continue;

  const project = JSON.parse(readFileSync(projectFile, 'utf8'));
  const locales = project.i18n?.locales ?? {};

  for (const [locale, config] of Object.entries(locales)) {
    const translations =
      typeof config === 'string' ? [config] : [config.translation ?? []].flat();

    for (const file of translations) {
      const path = join(root, file);
      if (!existsSync(path)) {
        problems.push(`${project.name} [${locale}]: missing file ${file}`);
        continue;
      }
      checkedFiles++;
      const xml = readFileSync(path, 'utf8');
      // Guards against passing without checking anything: every unit in the
      // file must have been understood by the parser below.
      const unitCount = xml.match(/<(trans-unit|unit)\b/g)?.length ?? 0;
      const { parsed, untranslated } = findUntranslated(xml);
      if (parsed !== unitCount) {
        problems.push(
          `${project.name} [${locale}] ${file}: could only read ${parsed} of ${unitCount} unit(s)`,
        );
      }
      for (const unit of untranslated) {
        problems.push(`${project.name} [${locale}] ${file}: ${unit}`);
      }
    }
  }
}

if (problems.length > 0) {
  console.error(`✖ ${problems.length} problem(s) with translations:\n`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(`✔ All translations complete (${checkedFiles} file(s) checked).`);

/**
 * Returns how many units were read and a description of every unit that is
 * not translated yet. Supports XLIFF 1.2 (<trans-unit>) and XLIFF 2.0
 * (<unit>/<segment>), with attributes in single or double quotes.
 */
function findUntranslated(xml) {
  const untranslated = [];
  let parsed = 0;
  const unitPattern =
    /<(trans-unit|unit)\b[^>]*\bid=(["'])(.+?)\2[^>]*>([\s\S]*?)<\/\1>/g;

  for (const [, , , id, body] of xml.matchAll(unitPattern)) {
    parsed++;
    const target = /<target\b([^>]*?)(?:\/>|>([\s\S]*?)<\/target>)/.exec(body);
    // XLIFF 2.0 keeps the state on <segment>, XLIFF 1.2 on <target>.
    const stateSource = /<segment\b([^>]*)>/.exec(body)?.[1] ?? target?.[1];
    const state = /\bstate=(["'])(.+?)\1/.exec(stateSource ?? '')?.[2];

    if (!target) {
      untranslated.push(`"${id}" has no target`);
    } else if (!target[2]?.trim()) {
      untranslated.push(`"${id}" has an empty target`);
    } else if (state && UNTRANSLATED_STATES.has(state)) {
      untranslated.push(`"${id}" is not translated yet (state="${state}")`);
    }
  }
  return { parsed, untranslated };
}
