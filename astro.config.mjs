// Configuración de Astro. El sitio es 100 % estático: el build deja todo en dist/.
import { defineConfig } from 'astro/config';
export default defineConfig({
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
