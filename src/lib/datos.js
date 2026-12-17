import sitio from '../data/sitio.json';
import cursosData from '../data/cursos.json';

export const cursos = cursosData.cursos;

export function horasTotales(c) { return c.sesiones * c.horasPorSesion; }

export function precioTexto(c) {
  return c.precio == null ? null : `S/ ${Number(c.precio).toLocaleString('es-PE')}`;
}

export function fechaTexto(f) {
  if (!f) return null;
  const d = new Date(f);
  return d.toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

// Publicaciones: archivos .md en src/content/publicaciones/
export function publicaciones() {
  const archivos = import.meta.glob('../content/publicaciones/*.md', { eager: true });
  return Object.entries(archivos)
    .map(([ruta, m]) => ({
      slug: ruta.split('/').pop().replace(/\.md$/, ''),
      ...m.frontmatter,
      Contenido: m.Content,
    }))
    .filter((p) => !p.borrador || sitio.mostrarBorradores)
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
}

export const tiposPublicacion = { nota: 'Nota', estudio: 'Estudio', datos: 'Datos', boletin: 'Boletín' };
