import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// A domain switch (e.g. to jirawat.is-a.dev) changes only `site`; every internal link is root-relative.
export default defineConfig({
  site: 'https://fuiji.github.io',
  trailingSlash: 'always',
  integrations: [mdx(), sitemap()],
});
