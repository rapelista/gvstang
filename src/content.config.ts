import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/blog',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    published: z.coerce.date(),
    /** Last substantive revision; drives dateModified and sitemap lastmod. */
    updated: z.coerce.date().optional(),
    lang: z.enum(['en', 'id']),
    keywords: z.array(z.string()).default([]),
  }),
});

export const collections = { blog };
