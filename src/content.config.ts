import { defineCollection, z } from 'astro:content';

/**
 * Zone feeder contact — one row in a zone's contact table.
 * Phone validation: Nigerian mobile/landline format (0 + 10–12 digits).
 */
const feederSchema = z.object({
  area: z.string().min(1),
  role: z.string().default('Feeder Manager'),
  /** Role-based contact name — or staff name pending G3 PII decision. */
  name: z.string().optional(),
  phone: z
    .string()
    .regex(/^0\d{9,12}$/, 'Nigerian phone: 0 followed by 10–12 digits')
    .optional(),
});

const zones = defineCollection({
  type: 'data',
  schema: z.object({
    state: z.enum(['Rivers', 'Bayelsa', 'Akwa Ibom', 'Cross River']),
    zoneName: z.string().min(1),
    zoneType: z.string().optional(),
    head: z
      .object({
        role: z.string().default('Zonal Head'),
        name: z.string().optional(),
        phone: z
          .string()
          .regex(/^0\d{9,12}$/, 'Nigerian phone: 0 followed by 10–12 digits')
          .optional(),
      })
      .optional(),
    feeders: z.array(feederSchema).default([]),
    /** Flag content as sample/placeholder so PendingChip can be shown. */
    _sample: z.boolean().default(false),
  }),
});

const news = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().min(1),
    date: z.coerce.date(),
    summary: z.string().max(300).optional(),
    author: z.string().optional(),
    image: z.string().optional(),
    published: z.boolean().default(false),
    _sample: z.boolean().default(false),
  }),
});

const jobs = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().min(1),
    department: z.string().optional(),
    location: z.string().default('Port Harcourt, Rivers State'),
    closingDate: z.coerce.date().optional(),
    published: z.boolean().default(false),
    _sample: z.boolean().default(false),
  }),
});

export const collections = { zones, news, jobs };
