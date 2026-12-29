import { defineConfig } from 'astro/config';

export const SITE_URL = 'https://tarangvarhsney.dev';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
});
