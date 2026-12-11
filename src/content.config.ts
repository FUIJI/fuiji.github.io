import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { labSchema } from './lib/lab';

// _template.md is part of the collection as a permanent draft: it never ships, the schema keeps it
// valid, and every production build has one draft for the tests to prove drafts stay out.
const lab = defineCollection({
  loader: glob({ base: './src/content/lab', pattern: '**/*.{md,mdx}' }),
  schema: labSchema,
});

export const collections = { lab };
