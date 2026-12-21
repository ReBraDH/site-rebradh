import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// SITE_BASE é preenchido pelo GitHub Actions: vazio no domínio próprio,
// "/site-rebradh" enquanto o site estiver em rebradh.github.io/site-rebradh.
export default defineConfig({
  site: 'https://www.rebradh.com.br',
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
