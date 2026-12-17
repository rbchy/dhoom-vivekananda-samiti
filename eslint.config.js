// ESLint: catches real mistakes in the code. Run with:  npm run lint
//   errors (stop CI): a name that does not exist, a React hook used the wrong way, unreachable or duplicate code …
//   warnings (shown only): something imported or set but never used
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'

export default [
  { ignores: ['dist*/**', 'demo/**', 'android/**', 'ios/**', 'playwright-report/**', 'test-results/**', 'event-images/**', 'node_modules/**'] },
  js.configs.recommended,
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest', sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser }
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      // Something imported or set but never used: a warning (shown, does not stop CI).
      // Capitalised names count as used, because JSX uses them (<Icon />) and plain ESLint cannot see that.
      'no-unused-vars': ['warn', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^[A-Z_]', caughtErrors: 'none' }]
    }
  },
  {
    files: ['tests/**/*.js', 'scripts/**/*.mjs', 'supabase/functions/**/*.{js,mjs}', '*.config.js', 'demo/**/*.mjs'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: { ...globals.node, ...globals.browser, Deno: 'readonly' } },
    rules: { 'no-unused-vars': ['warn', { varsIgnorePattern: '^_', argsIgnorePattern: '^_', caughtErrors: 'none' }] }
  }
]
