// Run "node export.mjs" to rebuild the offline, single-file presentation.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
let html = read('index.html')
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${read('style.css')}\n</style>`)
  .replace('<script defer src="wrapped.js"></script>', '')
  .replace('</body>', () => `<script>\n${read('wrapped.js')}\n</script>\n</body>`)
  .replace('</head>', () => `<!-- DM Sans\n${read('assets/dm-sans-LICENSE.txt')}\n-->\n</head>`);

const types = { woff2: 'font/woff2', svg: 'image/svg+xml', png: 'image/png' };
html = html.replace(/assets\/[^"')]+\.(?:png|svg|woff2)/g, file => {
  const data = readFileSync(new URL(file, import.meta.url)).toString('base64');
  return `data:${types[file.split('.').pop()]};base64,${data}`;
});

const output = new URL('dist/', import.meta.url);
mkdirSync(output, { recursive: true });
writeFileSync(new URL('DMA-Frontend-Wrapped-2026.html', output), html);
