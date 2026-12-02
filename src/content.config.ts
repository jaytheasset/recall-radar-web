import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const reports = defineCollection({
  loader: glob({ base: './src/content/reports', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    reviewedOn: z.string().date(),
    publishedOn: z.string().date().optional(),
    relatedRecallIds: z.array(z.string().min(1)).min(1),
    labelPhoto: z.object({
      recallId: z.string().min(1),
      caption: z.string().min(1),
      alt: z.string().min(1)
    }).optional()
  })
});

export const collections = { reports };
