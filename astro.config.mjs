import { defineConfig } from 'astro/config';

// TODO: Replace with production domain URL when deployed.
export const SITE_URL = 'https://example.com';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
});
