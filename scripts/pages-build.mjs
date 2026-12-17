// Prepara una copia del sitio para publicarla como prueba en GitHub Pages,
// donde vive en una subcarpeta (por ejemplo /ceincrimen-web/).
// Uso: npm run build && node scripts/pages-build.mjs /ceincrimen-web
// Deja el resultado en dist-pages/. El sitio real (en la raíz de su dominio) se publica desde dist/ sin este paso.
import { cpSync, rmSync, readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const base = (process.argv[2] || '/ceincrimen-web').replace(/\/$/, '');
rmSync('dist-pages', { recursive: true, force: true });
cpSync('dist', 'dist-pages', { recursive: true });
rmSync('dist-pages/api', { recursive: true, force: true }); // GitHub Pages no ejecuta PHP
writeFileSync('dist-pages/.nojekyll', '');

const fijar = (t) => t
  .replace(/(href|src|action|content)="\/(?!\/)/g, `$1="${base}/`)
  .replace(/url\(\/(?!\/)/g, `url(${base}/`)
  .replace(/(srcset="[^"]*)/g, (m) => m.replace(/(^srcset="|, )\/(?!\/)/g, `$1${base}/`));

const recorrer = (dir) => {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) recorrer(p);
    else if (['.html', '.css', '.js', '.xml', '.webmanifest'].includes(extname(p))) writeFileSync(p, fijar(readFileSync(p, 'utf8')));
  }
};
recorrer('dist-pages');
console.log(`Listo: dist-pages/ con base ${base}/`);
