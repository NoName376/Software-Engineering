import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(__dirname, '..');
const agentsPath = resolve(root, 'AGENTS.md');

describe('AGENTS.md matches the repository', () => {
  it('AGENTS.md exists at the project root', () => {
    expect(existsSync(agentsPath)).toBe(true);
  });

  it('every file listed under Structure exists', () => {
    const text = readFileSync(agentsPath, 'utf8');
    const structure = text.split('## Structure')[1]?.split('## ')[0] ?? '';
    const paths = [...structure.matchAll(/^- `([^`]+)`/gm)].map((m) => m[1]);
    expect(paths.length).toBeGreaterThan(0);
    const missing = paths.filter((p) => !existsSync(resolve(root, p)));
    expect(missing).toEqual([]);
  });

  it('every `npm run <script>` named in AGENTS.md exists in package.json', () => {
    const text = readFileSync(agentsPath, 'utf8');
    const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
    const scripts = [...text.matchAll(/npm run ([\w:-]+)/g)].map((m) => m[1]);
    const missing = scripts.filter((s) => !(s in pkg.scripts));
    expect(missing).toEqual([]);
  });
});
