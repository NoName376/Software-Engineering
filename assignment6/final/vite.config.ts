import { defineConfig, type Plugin } from 'vite';

// R5 fix: a strict Content-Security-Policy in the production build.
// (Only for the build: the dev server injects inline styles for hot reload.)
const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'";
const csp: Plugin = {
  name: 'csp-meta',
  apply: 'build',
  transformIndexHtml: (html) =>
    html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`),
};

// base './' so dist/ also works from a sub-folder (GitHub Pages) or as plain files.
export default defineConfig({ base: './', plugins: [csp] });
