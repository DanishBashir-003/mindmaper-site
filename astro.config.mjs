import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://mindmaper.com',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
