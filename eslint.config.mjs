/**
 * Copyright - 2026 - Maleesha Gimshan (github.com/maleeshagimshan98)
 */

import { defineConfig } from 'eslint/config';
import globals from 'globals';
import pluginJs from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import prettierConfig from 'eslint-config-prettier/flat';
import prettierPlugin from 'eslint-plugin-prettier';
import vitest from '@vitest/eslint-plugin';
import testingLibrary from 'eslint-plugin-testing-library';
import betterTailwindcss from 'eslint-plugin-better-tailwindcss';

/**
 * Config order matters: when several objects match a file, later objects override earlier ones.
 * - Presets go in `extends` so the custom `rules` in the same object win over them.
 * - eslint-config-prettier stays last so it switches off every formatting rule that Prettier owns.
 *
 * See Docs/rules/eslint/README.md before changing anything here.
 */
export default defineConfig([
  /** Global ignores */
  {
    ignores: ['node_modules', 'dist', 'build', 'coverage'],
  },

  /** Application source: TypeScript + React */
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [pluginJs.configs.recommended, tseslint.configs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: {
      globals: globals.browser, // Browser app: window, document, localStorage, ...
      parserOptions: {
        projectService: true, // Uses the nearest tsconfig.json for each file
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      prettier: prettierPlugin,
      'better-tailwindcss': betterTailwindcss,
    },
    settings: {
      'better-tailwindcss': {
        entryPoint: 'src/styles/css/styles.css', // Tailwind 4 entry: what defines the known classes
      },
    },
    rules: {
      /** ✅ TypeScript Rules */
      'no-unused-vars': 'off', // Replaced by the TypeScript-aware version below
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/explicit-function-return-type': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',

      /** ✅ Prettier: options come from .prettierrc.json (single source of truth) */
      'prettier/prettier': 'error',

      /** ✅ General JS Rules */
      'no-console': 'warn', // Allowed while developing, flagged for clean-up

      /** ✅ Tailwind: every class must be defined by Tailwind, a plugin or styles.css */
      'better-tailwindcss/no-unknown-classes': 'error',
    },
  },

  /** Specs: Vitest and Testing Library best practices, on top of the application rules above */
  {
    files: ['src/**/*.spec.{ts,tsx}'],
    extends: [vitest.configs.recommended, testingLibrary.configs['flat/react']],
  },

  /** Must stay last: disables ESLint rules that conflict with Prettier */
  prettierConfig,
]);
