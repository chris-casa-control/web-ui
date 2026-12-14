import nx from '@nx/eslint-plugin';
import betterTailwindcss from 'eslint-plugin-better-tailwindcss';
import baseConfig from '../../eslint.config.mjs';

export default [
  ...nx.configs['flat/angular'],
  ...nx.configs['flat/angular-template'],
  ...baseConfig,
  {
    files: ['**/*.ts'],
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'recipes',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'recipes',
          style: 'kebab-case',
        },
      ],
      // Numbers and percentages are always German, whatever the language
      // version; Angular's versions would follow the locale instead.
      // CommonModule is blocked too: it brings Angular's `number` and
      // `percent` pipes, which follow the locale and clash with ours of the
      // same name.
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@angular/common',
              importNames: [
                'DecimalPipe',
                'PercentPipe',
                'formatNumber',
                'formatPercent',
              ],
              message:
                'Use DecimalPipe, formatNumber, PercentPipe and formatPercent from @chriscasacontrol/angular-material-extension: numbers are always German ("1.234,5").',
            },
            {
              name: '@angular/common',
              importNames: ['CommonModule'],
              message:
                "CommonModule brings Angular's `number` and `percent` pipes, which follow the locale and clash with those from @chriscasacontrol/angular-material-extension. Import the directives and pipes you need individually.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.html'],
    plugins: { 'better-tailwindcss': betterTailwindcss },
    settings: {
      'better-tailwindcss': {
        entryPoint: `${import.meta.dirname}/src/styles.css`,
      },
    },
    // Class order is handled by the Prettier plugin tools/prettier/tailwind-class-order.mjs.
    rules: {
      'better-tailwindcss/enforce-shorthand-classes': 'error',
      'better-tailwindcss/no-conflicting-classes': 'error',
      'better-tailwindcss/no-duplicate-classes': 'error',
      'better-tailwindcss/no-unknown-classes': 'warn',
    },
  },
];
