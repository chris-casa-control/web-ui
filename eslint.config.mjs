import nx from '@nx/eslint-plugin';

export default [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  ...nx.configs['flat/javascript'],
  {
    ignores: ['**/dist'],
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: true,
          allow: ['^.*/eslint(\\.base)?\\.config\\.[cm]?[jt]s$'],
          // Every project needs one of these tags in its project.json,
          // otherwise it may not import any library.
          depConstraints: [
            {
              // Apps may use every library.
              sourceTag: 'app',
              onlyDependOnLibsWithTags: ['ui', 'util'],
            },
            {
              // UI libraries (Angular components, pipes, ...).
              sourceTag: 'ui',
              onlyDependOnLibsWithTags: ['ui', 'util'],
            },
            {
              // Framework-free types and functions, e.g. libs/base.
              sourceTag: 'util',
              onlyDependOnLibsWithTags: ['util'],
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      '**/*.ts',
      '**/*.tsx',
      '**/*.cts',
      '**/*.mts',
      '**/*.js',
      '**/*.jsx',
      '**/*.cjs',
      '**/*.mjs',
    ],
    // Override or add rules here
    rules: {},
  },
];
