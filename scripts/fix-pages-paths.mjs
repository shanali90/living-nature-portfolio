import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

async function rewrite(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) { await rewrite(path); continue; }
    if (!/\.(html|js|css|json)$/.test(entry.name)) continue;
    const text = await readFile(path, 'utf8');
    const fixed = text.replace(/(?<!\/living-nature-portfolio)\/assets\//g, '/living-nature-portfolio/assets/')
      .replace(/(?<!\/living-nature-portfolio)\/fonts\//g, '/living-nature-portfolio/fonts/');
    if (fixed !== text) await writeFile(path, fixed);
  }
}

await rewrite('dist');
