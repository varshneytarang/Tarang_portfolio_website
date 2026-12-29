import { defineConfig } from 'astro/config';

export const SITE_URL = 'https://www.tarangvarshney.dev';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
});
