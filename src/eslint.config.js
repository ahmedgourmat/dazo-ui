import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const PLATFORM_SPLIT = 'warn'
const TESTS = ['**/*.test.{ts,tsx}', 'test/**', '*.config.ts']
const NO_REACT_NATIVE = ['react-native', 'react-native-web'].map((name) => ({
  name,
  message: 'Only .native files may import React Native. Use the Dazo types (styles/style.types.ts) or split the file.',
}))
const DOM_GLOBALS = ['window', 'document', 'navigator', 'HTMLElement'].map((name) => ({
  name,
  message: 'Only .web files may use the DOM. Split the file, or move this into its .web variant.',
}))

// Same setup as apps/web, minus react-refresh (that one is for Vite apps, not libraries).
export default defineConfig([
  globalIgnores(['dist', 'coverage', '.turbo']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
  },
  {
    // Build scripts and config files run in Node.
    files: ['scripts/**/*.js', '*.config.{js,ts}'],
    languageOptions: { globals: globals.node },
  },
  // Platform split (docs/platform-split): web files never load React Native, and
  // only web files touch the DOM. 'warn' while components move; 'error' in Phase 6.
  {
    files: ['**/*.{ts,tsx}'],
    ignores: [...TESTS, '**/*.native.{ts,tsx}'],
    rules: { 'no-restricted-imports': [PLATFORM_SPLIT, { paths: NO_REACT_NATIVE, patterns: ['react-native/*', 'react-native-web/*'] }] },
  },
  {
    files: ['**/*.{ts,tsx}'],
    ignores: [...TESTS, '**/*.web.{ts,tsx}'],
    rules: {
      'no-restricted-globals': [PLATFORM_SPLIT, ...DOM_GLOBALS],
      // `globalThis as unknown as { document }` reaches the DOM without naming a global.
      'no-restricted-syntax': [PLATFORM_SPLIT, {
        selector: "TSAsExpression[expression.name='globalThis']",
        message: 'Casting globalThis is how shared code reaches the DOM. Move this into a .web file.',
      }],
    },
  },
])
