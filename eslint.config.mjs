// eslint.config.mjs
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    ignores: [
      'node_modules/**',
      'dist/**',
      'test-results/**',
      'reports/**',
      'allure-results/**',
      'tests/ai-generated/**',
    ],
  },
  {
    rules: {
      // Allow unused vars when prefixed with _
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      // Warn on explicit any — avoid but don't block
      '@typescript-eslint/no-explicit-any': 'warn',
      // Require async functions to be awaited
      '@typescript-eslint/no-floating-promises': 'error',
      // Allow empty catch blocks (common in retry/healing patterns)
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
);
