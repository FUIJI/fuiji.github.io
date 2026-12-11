import { defineHastPlugin } from 'satteri';

/**
 * Wraps every <table> in <div class="table-wrap">, so a table wider than a phone scrolls inside the
 * post instead of pushing the whole page sideways. The table itself keeps its semantics.
 */
export const wrapTables = defineHastPlugin({
  name: 'wrap-tables',
  element: {
    filter: ['table'],
    visit(node, ctx) {
      ctx.wrapNode(node, { type: 'element', tagName: 'div', properties: { className: ['table-wrap'] }, children: [] });
    },
  },
});
