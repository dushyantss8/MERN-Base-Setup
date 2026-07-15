import { z } from 'zod';

const stringList = z.union([z.array(z.string()), z.string()]).optional();

export const createBlogSchema = z.object({
  body: z.object({
    title: z.string().trim().min(2).max(200),
    slug: z.string().trim().min(2).max(120).optional(),
    excerpt: z.string().trim().max(500).optional(),
    content: z.string().optional(),
    categories: stringList,
    tags: stringList,
    seoTitle: z.string().trim().max(70).optional(),
    metaDescription: z.string().trim().max(160).optional(),
    canonicalUrl: z.union([z.literal(''), z.string().url()]).optional(),
    status: z.enum(['draft', 'published', 'archived']).optional(),
    isFeatured: z.boolean().optional(),
    featuredImage: z.string().nullable().optional(),
  }),
});

export const updateBlogSchema = z.object({
  body: z.object({
    title: z.string().trim().min(2).max(200).optional(),
    slug: z.string().trim().min(2).max(120).optional(),
    excerpt: z.string().trim().max(500).optional(),
    content: z.string().optional(),
    categories: stringList,
    tags: stringList,
    seoTitle: z.string().trim().max(70).optional(),
    metaDescription: z.string().trim().max(160).optional(),
    canonicalUrl: z.union([z.literal(''), z.string().url()]).optional(),
    status: z.enum(['draft', 'published', 'archived']).optional(),
    isFeatured: z.boolean().optional(),
    featuredImage: z.string().nullable().optional(),
    contentImages: z.array(z.string()).optional(),
  }),
  params: z.object({
    id: z.string().min(1),
  }),
});

export const blogIdParamSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
});

export const blogSlugParamSchema = z.object({
  params: z.object({
    slug: z.string().min(1),
  }),
});

export const listBlogsQuerySchema = z.object({
  query: z
    .object({
      page: z.coerce.number().optional(),
      limit: z.coerce.number().optional(),
      search: z.string().optional(),
      category: z.string().optional(),
      tag: z.string().optional(),
      status: z.enum(['draft', 'published', 'archived']).optional(),
      sort: z.enum(['latest', 'oldest', 'popular', 'title']).optional(),
      featured: z.enum(['true', 'false']).optional(),
    })
    .optional()
    .default({}),
});

export const createCommentSchema = z.object({
  body: z
    .object({
      body: z.string().trim().min(3).max(2000),
      guestName: z.string().trim().min(2).max(80).optional(),
      guestEmail: z.string().trim().email().toLowerCase().optional(),
      guestWebsite: z.union([z.literal(''), z.string().trim().url()]).optional(),
      /** Honeypot — must stay empty; bots that fill it are rejected */
      websiteUrl: z.string().optional().default(''),
    })
    .superRefine((data, ctx) => {
      if (data.websiteUrl && String(data.websiteUrl).trim() !== '') {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Invalid submission', path: ['websiteUrl'] });
      }
    }),
  params: z.object({
    slug: z.string().min(1),
  }),
});

export const listCommentsQuerySchema = z.object({
  query: z
    .object({
      page: z.coerce.number().optional(),
      limit: z.coerce.number().optional(),
    })
    .optional()
    .default({}),
  params: z.object({
    slug: z.string().min(1),
  }),
});
