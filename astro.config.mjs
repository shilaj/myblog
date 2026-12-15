// Site-wide build settings. You rarely need to touch this file.
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://shilaj.com.np',
  integrations: [sitemap()],
  // Old addresses from the previous version of the site keep working.
  redirects: {
    '/blogs': '/blog/',
    '/blogs/2022-06-19-vipassana': '/blog/vipassana/',
    '/conferences': '/talks/',
    '/hobbies': '/poems/',
    '/hobbies/projects/colortap': '/projects/colortap/',
    '/hobbies/poetry/2018-02-11-love_letter': '/poems/love-letter/',
    '/hobbies/poetry/2020-05-24-gulaam': '/poems/gulaam/',
    '/hobbies/poetry/2021-04-12-closure': '/poems/closure/',
    '/hobbies/poetry/2021-11-29-bhagwan': '/poems/bhagwan/',
    '/hobbies/poetry/2023-11-14-biyog': '/poems/biyog/',
    '/hobbies/poetry/2023-11-14-me': '/poems/me/',
    '/hobbies/poetry/2023-11-14-rawi': '/poems/rawi/',
    '/hobbies/poetry/2024-01-01-reminiscing': '/poems/reminiscing/',
    '/hobbies/poetry/2024-04-29-TimeAndSituation': '/poems/time-and-situation/',
    '/hobbies/poetry/2025-06-06-beauty': '/poems/beauty/',
  },
});
