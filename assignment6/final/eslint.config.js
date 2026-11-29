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
        { property: 'outerHTML', message: 'Use textContent (AC6).' },
        { property: 'insertAdjacentHTML', message: 'Use textContent (AC6).' },
        { property: 'createContextualFragment', message: 'Use textContent (AC6).' },
        { property: 'srcdoc', message: 'No inline documents (AC6).' },
        { object: 'document', property: 'write', message: 'No document.write (AC6).' },
        { object: 'document', property: 'writeln', message: 'No document.write (AC6).' }],
      'no-restricted-syntax': ['error', {
        selector: "CallExpression[callee.property.name='setAttribute'][arguments.0.value=/^on/i]",
        message: 'No inline event handlers (AC6).' }],
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
    },
  },
  // Tests may build a DOM from the page's own markup.
  { files: ['tests/**'], rules: { 'no-restricted-properties': 'off' } },
);
