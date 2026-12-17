// Revisa los datos antes de publicar: npm run check-data
// Falla si hay cifras sin fuente o campos obligatorios vacíos, y lista lo que sigue pendiente.
import { readFileSync, readdirSync } from 'node:fs';
const leer = (p) => JSON.parse(readFileSync(new URL(`../src/data/${p}`, import.meta.url)));
const errores = [], pendientes = [];
const sitio = leer('sitio.json'), equipo = leer('equipo.json'), cursos = leer('cursos.json').cursos, obs = leer('observatorio.json');

if (!sitio.contacto.correo) pendientes.push('sitio.json: correo general');
if (!sitio.url) pendientes.push('sitio.json: url (dominio)');
if (!sitio.formulario.endpoint) pendientes.push('sitio.json: formulario.endpoint');
for (const p of equipo.personas) {
  if (!p.cargo) pendientes.push(`equipo.json: cargo de ${p.nombre}`);
  if (!p.bio) pendientes.push(`equipo.json: reseña de ${p.nombre}`);
  else if (p.estadoBio !== 'validada') pendientes.push(`equipo.json: validar reseña de ${p.nombre}`);
  if (!p.foto) pendientes.push(`equipo.json: foto de ${p.nombre}`);
}
const slugs = new Set();
for (const c of cursos) {
  if (!/^[a-z0-9-]+$/.test(c.slug)) errores.push(`cursos.json: slug inválido "${c.slug}" (solo minúsculas, números y guiones)`);
  if (slugs.has(c.slug)) errores.push(`cursos.json: slug repetido "${c.slug}"`); slugs.add(c.slug);
  for (const k of ['titulo', 'subtitulo', 'resumen', 'modalidad']) if (!c[k]) errores.push(`cursos.json: ${c.slug} sin ${k}`);
  for (const k of ['inicio', 'horario', 'precio', 'certificado', 'inscripcionUrl']) if (c[k] == null) pendientes.push(`cursos.json: ${c.slug} → ${k}`);
}
for (const i of obs.indicadores) {
  if (!i.fuente || !i.fechaCorte) errores.push(`observatorio.json: el indicador "${i.nombre}" no tiene fuente o fecha de corte`);
}
const dir = new URL('../src/content/publicaciones/', import.meta.url);
for (const f of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
  const txt = readFileSync(new URL(f, dir), 'utf8');
  const fm = txt.split('---')[1] ?? '';
  if (!/^fuentes:\s*\n\s+-/m.test(fm)) errores.push(`publicaciones/${f}: falta la lista de fuentes`);
  if (/^borrador:\s*true/m.test(fm)) pendientes.push(`publicaciones/${f}: es borrador`);
}
if (pendientes.length) console.log('Pendiente:\n  ' + pendientes.join('\n  '));
if (errores.length) { console.error('\nErrores:\n  ' + errores.join('\n  ')); process.exit(1); }
console.log('\nDatos válidos.');
