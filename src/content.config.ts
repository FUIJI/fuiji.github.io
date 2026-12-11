import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { labSchema } from './lib/lab';

// Files starting with "_" (the template) are not posts.
const lab = defineCollection({
  loader: glob({ base: './src/content/lab', pattern: '**/[^_]*.{md,mdx}' }),
  schema: labSchema,
});

export const collections = { lab };
