import sitio from '../data/sitio.json';
import { cursos, publicaciones } from '../lib/datos.js';
import { menu } from '../data/menu.js';
// Se genera en cada build. Solo lista páginas cuando sitio.url ya está definido.
export function GET() {
  const base = (sitio.url ?? '').replace(/\/$/, '');
  const rutas = base ? [
    ...menu.map((m) => m.href), '/privacidad/',
    ...cursos.map((c) => `/cursos/${c.slug}/`),
    ...publicaciones().filter((p) => !p.borrador).map((p) => `/investigacion/${p.slug}/`),
  ] : [];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rutas.map((r) => `  <url><loc>${base}${r}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
