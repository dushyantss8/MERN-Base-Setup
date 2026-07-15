import { z } from 'zod';
import { ROLES } from '../constants/index.js';

const booleanQuery = z
  .union([z.boolean(), z.enum(['true', 'false'])])
  .optional()
  .transform((value) => {
    if (value === undefined) return undefined;
    if (typeof value === 'boolean') return value;
    return value === 'true';
  });

export const adminLoginSchema = z.object({
  body: z.object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(1, 'Password is required'),
  }),
});

const roleEnum = z.enum([ROLES.USER, ROLES.ADMIN, ROLES.SUPER_ADMIN]);

export const adminUserListSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(10),
    search: z.string().trim().optional().default(''),
    role: roleEnum.optional(),
    isActive: booleanQuery,
    isEmailVerified: booleanQuery,
    sortBy: z.enum(['createdAt', 'updatedAt', 'name', 'email', 'role', 'lastLoginAt']).optional().default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  }),
});

export const adminUserIdSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
});

export const adminUpdateUserSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z
    .object({
      name: z.string().trim().min(2).max(80).optional(),
      email: z.string().trim().email().toLowerCase().optional(),
      role: roleEnum.optional(),
      isActive: z.boolean().optional(),
      isEmailVerified: z.boolean().optional(),
      permissions: z.array(z.string()).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, { message: 'At least one field is required' }),
});

export const adminBulkUsersSchema = z.object({
  body: z.object({
    ids: z.array(z.string().min(1)).min(1),
    action: z.enum(['activate', 'deactivate', 'delete']),
  }),
});

export const adminChartQuerySchema = z.object({
  query: z.object({
    days: z.coerce.number().int().min(7).max(90).optional().default(30),
  }),
});

export const adminRecentQuerySchema = z.object({
  query: z.object({
    limit: z.coerce.number().int().min(1).max(20).optional().default(8),
  }),
});

export const adminBlogListSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(10),
    search: z.string().trim().optional().default(''),
    status: z.enum(['draft', 'published', 'archived']).optional(),
    featured: z.enum(['true', 'false']).optional(),
    category: z.string().trim().optional(),
    sortBy: z.enum(['title', 'createdAt', 'updatedAt', 'publishedAt', 'viewCount', 'status']).optional(),
    sortOrder: z.enum(['asc', 'desc']).optional(),
    sort: z.enum(['latest', 'oldest', 'title', 'published', 'views']).optional(),
  }),
});

export const adminBlogIdSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
});

export const adminBlogUpdateSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z
    .object({
      title: z.string().trim().min(2).max(200).optional(),
      slug: z.string().trim().min(2).max(120).optional(),
      excerpt: z.string().trim().max(500).optional(),
      content: z.string().optional(),
      status: z.enum(['draft', 'published', 'archived']).optional(),
      isFeatured: z.boolean().optional(),
      categories: z.union([z.array(z.string()), z.string()]).optional(),
      tags: z.union([z.array(z.string()), z.string()]).optional(),
      seoTitle: z.string().trim().max(70).optional(),
      metaDescription: z.string().trim().max(160).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, { message: 'At least one field is required' }),
});

export const adminBlogBulkSchema = z.object({
  body: z.object({
    ids: z.array(z.string().min(1)).min(1),
    action: z.enum(['delete', 'publish', 'unpublish', 'feature', 'unfeature']),
  }),
});

export const adminCommentListSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    search: z.string().trim().optional().default(''),
    status: z.enum(['pending', 'approved', 'rejected']).optional(),
    blogId: z.string().optional(),
    sort: z.enum(['latest', 'oldest']).optional(),
  }),
});

export const adminCommentIdSchema = z.object({
  params: z.object({
    commentId: z.string().min(1),
  }),
});

export const adminCommentStatusSchema = z.object({
  params: z.object({ commentId: z.string().min(1) }),
  body: z.object({
    status: z.enum(['pending', 'approved', 'rejected']),
  }),
});

export const adminCommentBulkSchema = z.object({
  body: z.object({
    ids: z.array(z.string().min(1)).min(1),
    action: z.enum(['approve', 'reject', 'delete']),
  }),
});
