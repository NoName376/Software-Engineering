import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import security from 'eslint-plugin-security';
import globals from 'globals';

export default tseslint.config(
  { ignores: ['dist', 'lowcode-node-red', 'e2e'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  security.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser } },
    rules: {
      // SAST: forbid HTML sinks and dynamic code
      'no-restricted-properties': ['error',
        { property: 'innerHTML', message: 'Use textContent (AC6).' },
        { property: 'outerHTML', message: 'Use textContent (AC6).' }],
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
    },
  },
);
