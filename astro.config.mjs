import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { wrapTables } from './src/lib/wrap-tables';

// A domain switch (e.g. to jirawat.is-a.dev) changes only `site`; every internal link is root-relative.
export default defineConfig({
  site: 'https://fuiji.github.io',
  trailingSlash: 'always',
  integrations: [mdx(), sitemap()],
  markdown: {
    // Sätteri is Astro 7's Markdown processor; .mdx files inherit it.
    processor: satteri({ hastPlugins: [wrapTables] }),
    // Code colours for both themes as CSS variables, with no inline background:
    // the post page picks the set that matches html[data-theme] and keeps the site's own background.
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false },
  },
});
