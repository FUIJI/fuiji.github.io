import { z } from 'astro/zod';

const nonEmpty = z.string().trim().min(1);

const httpUrl = z.string().refine((value) => {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}, 'must be an http(s) URL');

/** Front matter of a Lab post (design §5.4). A missing or invalid field fails the build. */
export const labSchema = z.object({
  title: nonEmpty,
  date: z.coerce.date(),
  lang: z.enum(['en', 'th']),
  summary: nonEmpty,
  repo: z.union([z.literal('private'), httpUrl]),
  tags: z.array(z.string()).optional(),
  draft: z.boolean().default(false),
});

/** Newest first. Drafts are dropped unless `includeDrafts` (pages pass import.meta.env.DEV). */
export function publishedPosts<T extends { data: { date: Date; draft: boolean } }>(posts: T[], includeDrafts: boolean): T[] {
  return posts
    .filter((post) => includeDrafts || !post.data.draft)
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** YYYY-MM. Front-matter dates parse as UTC midnight, so UTC keeps the written date in every time zone. */
export const formatMonth = (d: Date): string => d.toISOString().slice(0, 7);

/** YYYY-MM-DD, in UTC for the same reason. */
export const formatDay = (d: Date): string => d.toISOString().slice(0, 10);
