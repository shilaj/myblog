// Tells Astro which Markdown files exist and which frontmatter fields they may use.
// Rule of thumb: every folder in content/ is a menu heading, every .md inside it is one item.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// File and folder names become web addresses: "My Poem.md" -> "my-poem".
const slug = (path: string) => path.replace(/\.md$/, '').trim().toLowerCase().replace(/\s+/g, '-');

// Accepts 2026, 2026-06 or 2026-06-01 (always read as UTC, so the day never shifts).
const date = z.preprocess(
  (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v)),
  z.string()
    .regex(/^\d{4}(-\d{2}(-\d{2})?)?$/, 'write dates as 2026, 2026-06 or 2026-06-01')
    .transform((s) => new Date(s.length === 4 ? `${s}-01-01` : s)),
);

// content/<folder>/_index.md : one per heading.
const sections = defineCollection({
  loader: glob({
    base: './content',
    pattern: '*/_index.md',
    generateId: ({ entry }) => slug(entry.split('/')[0]),
  }),
  schema: z.object({
    title: z.string(),
    order: z.number().default(99),
    // posts: dated list, each item gets a page (blog, poems)
    // cards: picture grid, each item gets a page (research, projects)
    // list:  citation list, items link out (publications, talks)
    // page:  just the text of _index.md (CV)
    layout: z.enum(['posts', 'cards', 'list', 'page']).default('posts'),
    description: z.string().optional(),
    // true for poems: every line break you type is kept on the page.
    keepLineBreaks: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

// content/<folder>/<item>.md : one per post, poem, paper, talk, project...
const items = defineCollection({
  loader: glob({
    base: './content',
    pattern: '*/[!_]*.md',
    generateId: ({ entry }) => slug(entry),
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: date.optional(),
      summary: z.string().optional(),
      tags: z.array(z.string()).default([]),
      cover: image().optional(),
      video: z.string().optional(), // /media/file.mp4 or a YouTube link
      authors: z.string().optional(),
      venue: z.string().optional(),
      link: z.string().optional(),
      preprint: z.string().optional(),
      code: z.string().optional(),
      badges: z.array(z.string()).default([]),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

// content/about.md (+ about.ne.md, about.ko.md for other languages).
const about = defineCollection({
  loader: glob({
    base: './content',
    pattern: 'about*.md',
    generateId: ({ entry }) => entry.match(/^about\.?(\w*)\.md$/)?.[1] || 'en',
  }),
  schema: ({ image }) =>
    z.object({
      name: z.string().optional(),
      role: z.string().optional(),
      headline: z.string(),
      summary: z.string().optional(),
      photo: image().optional(),
      status: z.string().optional(),
      cv: z.string().optional(),
      links: z.record(z.string(), z.string()).default({}),
    }),
});

export const collections = { sections, items, about };
