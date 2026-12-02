// Copies the tracker's web files (repository root) into mobile/www so Capacitor can package them.
// The website on GitHub Pages and the app always run the same code; nothing is edited here.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const out = join(here, 'www');

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

for (const f of readdirSync(root)) {
  if (f.endsWith('.html')) cpSync(join(root, f), join(out, f));
}
for (const dir of ['css', 'js', 'assets']) {
  if (existsSync(join(root, dir))) cpSync(join(root, dir), join(out, dir), { recursive: true });
}
console.log('Copied web files into', out);
