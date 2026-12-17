# Sitio web de CEINCRIMEN

> **Prototipo en revisión.** Esta es una versión de prueba del sitio de CEINCRIMEN para que el equipo la revise. No es el sitio oficial: los textos marcados como propuesta esperan aprobación y lo resaltado en amarillo falta. Las páginas llevan `noindex` para que los buscadores no las muestren.
>
> Vista de prueba: https://ruedacultural.github.io/ceincrimen-web/ (rama `gh-pages`, generada con `npm run build && node scripts/pages-build.mjs /ceincrimen-web`).


Sitio del Centro de Estudios e Investigación contra el Crimen. Está hecho con [Astro](https://astro.build): el código genera páginas HTML estáticas que se suben a cualquier hosting, sin WordPress, sin base de datos y sin plugins que actualizar.

Estado: **prototipo en revisión**. Lo marcado en amarillo en el sitio es contenido que falta.

## Qué hay en cada carpeta

| Carpeta o archivo | Para qué sirve | ¿Se edita seguido? |
|---|---|---|
| `src/data/sitio.json` | Nombre, lema, dirección, correo, redes, formulario | A veces |
| `src/data/cursos.json` | Cursos: temario, fechas, precio, docentes, inscripción | Sí |
| `src/data/equipo.json` | Personas del equipo, cargo, reseña y foto | A veces |
| `src/data/observatorio.json` | Módulos e indicadores del observatorio | Cuando se active |
| `src/content/publicaciones/` | Una nota o estudio por archivo `.md` | Sí |
| `src/data/menu.js` | Menú principal | Rara vez |
| `public/img/` | Logos, fotos y la imagen para redes (`og.png`) | A veces |
| `src/pages/`, `src/components/`, `src/layouts/`, `src/styles/` | Diseño y estructura | Solo quien programa |

Regla general: **el contenido se cambia en `src/data/` y `src/content/`; el diseño no se toca para cambiar textos.**

Un valor `null` en los JSON se muestra como "pendiente" mientras `prototipo` sea `true`. Cuando sea `false`, se muestra "Por anunciar" o se oculta.

## Tareas frecuentes

**Cambiar fecha, precio o enlace de inscripción de un curso.** En `src/data/cursos.json`, edita `inicio` (formato `2027-01-25`), `precio` (solo el número, en soles), `horario` (texto) e `inscripcionUrl` (enlace de pago o formulario externo). Si `inscripcionUrl` queda en `null`, el botón lleva al formulario de contacto con el curso ya elegido.

**Agregar un curso.** Copia el bloque del curso en `cursos.json`, cámbiale el `slug` (minúsculas y guiones, será la dirección: `/cursos/el-slug/`) y el contenido. La página del curso se crea sola.

**Publicar una nota o estudio.** Copia `src/content/publicaciones/ejemplo-formato-de-nota.md`, cámbiale el nombre (será la dirección) y llena el encabezado: `titulo`, `fecha`, `tipo` (`nota`, `estudio`, `datos` o `boletin`), `resumen`, `autores`, `temas` y **`fuentes`** (obligatorio). Escribe el texto debajo en Markdown. Pon `borrador: false` para publicarla.

**Agregar una persona al equipo.** Sube su foto cuadrada (mínimo 800 × 800 px) a `public/img/equipo/` y agrega su entrada en `equipo.json` con el nombre del archivo en `foto`. Cuando la persona apruebe su reseña, cambia `estadoBio` a `"validada"`.

**Activar el observatorio.** Llena `indicadores` en `observatorio.json` y cambia `publicado` a `true`. Cada indicador lleva esta forma:

```json
{ "id": "ejemplo", "nombre": "Nombre del indicador", "unidad": "Qué mide y en qué unidad",
  "fuente": "Institución, base de datos", "fechaCorte": "AAAA-MM-DD",
  "serie": [ { "periodo": "2025", "valor": 0 }, { "periodo": "2026", "valor": 0 } ] }
```

Un indicador sin `fuente` o sin `fechaCorte` no se publica y hace fallar la revisión de datos.

## Trabajar en tu computadora

Necesitas [Node.js](https://nodejs.org) 22 o más reciente.

```bash
npm install          # la primera vez
npm run dev          # abre el sitio en http://localhost:4321 y se actualiza al guardar
npm run check-data   # revisa los datos y lista lo pendiente
npm run build        # genera el sitio final en la carpeta dist/
```

## Publicar en el hosting

1. Antes de publicar: en `sitio.json` pon `"prototipo": false`, `"mostrarBorradores": false` y `"url": "https://tudominio"`.
2. Corre `npm run check-data` y luego `npm run build`.
3. Sube **el contenido** de la carpeta `dist/` (no la carpeta misma) a `public_html` o a la carpeta raíz del dominio, con el administrador de archivos del hosting o por FTP. Conviene comprimir `dist/` en un zip, subirlo y descomprimirlo allí.
4. Activa el certificado SSL (https) en el panel del hosting. El archivo `.htaccess` incluido redirige a https y muestra la página 404 propia en servidores Apache.

Si más adelante quieren que el sitio se publique solo al guardar cambios, se puede conectar el repositorio a un servicio de despliegue automático. No es necesario para empezar.

## Formulario de contacto

Por defecto el formulario muestra que aún no está conectado. Para activarlo en un hosting con PHP:

1. En `public/api/contacto.php` escribe el correo que recibe los mensajes (`DESTINO`) y un correo del mismo dominio como remitente (`REMITENTE`).
2. En `sitio.json` pon `"endpoint": "/api/contacto.php"`.
3. Construye y sube el sitio. Envía un mensaje de prueba y revisa que llegue.

Cada mensaje se guarda además en `ceincrimen-mensajes/mensajes.csv`, una carpeta fuera de `public_html`, para que no se pierda si el correo falla. El script descarta robots con un campo trampa y un tiempo mínimo de llenado, y limita a 5 mensajes por persona cada 10 minutos.

## Buenas prácticas para que el sitio no dependa de una sola persona

- Guarda este proyecto en un repositorio de GitHub **a nombre de CEINCRIMEN** (una organización o cuenta institucional), no en una cuenta personal.
- El dominio, el hosting y el correo general también a nombre de CEINCRIMEN, con las fechas de renovación anotadas.
- Para dar acceso a alguien, agrégalo como colaborador en GitHub y en el hosting. No compartas contraseñas.
- Todo lo que se cambie, se cambia aquí y se vuelve a subir. No edites archivos directamente en el hosting, porque el próximo build los reemplaza.

## Identidad visual

Colores, tipografías y reglas de uso del logo están en el manual de identidad de CEINCRIMEN. Los colores del sitio están definidos una sola vez al inicio de `src/styles/global.css`.
