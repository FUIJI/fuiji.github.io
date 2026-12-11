import { markdownToHtml } from 'satteri';
import { expect, test } from 'vitest';
import { wrapTables } from '../../src/lib/wrap-tables';

const md = ['| Model | RAM |', '|---|---|', '| 4B | 5.1 GB |', '', 'Between the tables.', '', '| a |', '|---|', '| 1 |'].join('\n');

test('wraps every table in div.table-wrap, so a wide table scrolls inside the post, not the page', () => {
  const { html } = markdownToHtml(md, { hastPlugins: [wrapTables], features: { gfm: true } });
  expect(html.match(/<div class="table-wrap"><table>/g)?.length).toBe(2);
  expect(html).toContain('<p>Between the tables.</p>');
});
