import blogRepository from '../repositories/blog.repository.js';
import blogCommentRepository from '../repositories/blogComment.repository.js';
import { NotFoundError, ValidationError } from '../utils/AppError.js';
import { estimateReadingTime, slugify } from '../utils/slug.js';

class AdminBlogService {
  async list(query = {}) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
    const skip = (page - 1) * limit;
    const filter = {};

    if (query.status) filter.status = query.status;
    if (query.featured === 'true') filter.isFeatured = true;
    if (query.featured === 'false') filter.isFeatured = false;
    if (query.category) filter.categories = String(query.category).toLowerCase();
    if (query.search) {
      filter.$or = [
        { title: { $regex: query.search, $options: 'i' } },
        { slug: { $regex: query.search, $options: 'i' } },
        { excerpt: { $regex: query.search, $options: 'i' } },
      ];
    }

    const allowedSort = new Set(['title', 'createdAt', 'updatedAt', 'publishedAt', 'viewCount', 'status']);
    let sort = '-updatedAt';
    if (query.sortBy && allowedSort.has(query.sortBy)) {
      sort = `${query.sortOrder === 'asc' ? '' : '-'}${query.sortBy}`;
    } else if (query.sort === 'oldest') sort = 'updatedAt';
    else if (query.sort === 'title') sort = 'title';
    else if (query.sort === 'published') sort = '-publishedAt';
    else if (query.sort === 'views') sort = '-viewCount';
    else if (query.sort === 'latest') sort = '-updatedAt';

    const { items, total } = await blogRepository.findMany(filter, { skip, limit, sort });
    const ids = items.map((item) => item._id);
    const counts = await blogCommentRepository.aggregateCountsByBlog(ids);
    const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c]));

    return {
      items: items.map((item) => {
        const stats = countMap[item.id] || { total: 0, pending: 0, approved: 0, rejected: 0 };
        return {
          ...item.toPublicObject(),
          commentCount: stats.total,
          pendingCommentCount: stats.pending,
          approvedCommentCount: stats.approved,
          rejectedCommentCount: stats.rejected,
        };
      }),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    };
  }

  async getById(id) {
    const blog = await blogRepository.findById(id);
    if (!blog) throw new NotFoundError('Blog not found');

    const [pending, approved, rejected, total] = await Promise.all([
      blogCommentRepository.count({ blog: id, status: 'pending' }),
      blogCommentRepository.count({ blog: id, status: 'approved' }),
      blogCommentRepository.count({ blog: id, status: 'rejected' }),
      blogCommentRepository.count({ blog: id }),
    ]);

    const { items: comments } = await blogCommentRepository.findMany(
      { blog: id },
      { limit: 200, sort: '-createdAt' }
    );

    return {
      blog: blog.toPublicObject(),
      commentStats: { total, pending, approved, rejected },
      comments: comments.map((c) => c.toAdminObject()),
    };
  }

  async update(id, data) {
    const existing = await blogRepository.findById(id);
    if (!existing) throw new NotFoundError('Blog not found');

    const payload = {};
    if (data.title !== undefined) payload.title = data.title;
    if (data.excerpt !== undefined) payload.excerpt = data.excerpt;
    if (data.content !== undefined) {
      payload.content = data.content;
      payload.readingTimeMinutes = estimateReadingTime(data.content);
    }
    if (data.status !== undefined) {
      payload.status = data.status;
      if (data.status === 'published' && !existing.publishedAt) {
        payload.publishedAt = new Date();
      }
    }
    if (data.isFeatured !== undefined) payload.isFeatured = data.isFeatured;
    if (data.categories !== undefined) {
      payload.categories = Array.isArray(data.categories)
        ? data.categories
        : String(data.categories)
            .split(',')
            .map((v) => v.trim().toLowerCase())
            .filter(Boolean);
    }
    if (data.tags !== undefined) {
      payload.tags = Array.isArray(data.tags)
        ? data.tags
        : String(data.tags)
            .split(',')
            .map((v) => v.trim().toLowerCase())
            .filter(Boolean);
    }
    if (data.seoTitle !== undefined) payload.seoTitle = data.seoTitle;
    if (data.metaDescription !== undefined) payload.metaDescription = data.metaDescription;
    if (data.slug) {
      let base = slugify(data.slug);
      let candidate = base;
      let n = 0;
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const clash = await blogRepository.findOne({
          slug: candidate,
          _id: { $ne: id },
        });
        if (!clash) break;
        n += 1;
        candidate = `${base}-${n}`;
      }
      payload.slug = candidate;
    }

    const updated = await blogRepository.updateById(id, payload);
    return updated.toPublicObject();
  }

  async remove(id) {
    const existing = await blogRepository.findById(id);
    if (!existing) throw new NotFoundError('Blog not found');
    await blogCommentRepository.deleteMany({ blog: id });
    await blogRepository.deleteById(id);
    return { deleted: true };
  }

  async publish(id) {
    return this.update(id, { status: 'published' });
  }

  async unpublish(id) {
    return this.update(id, { status: 'draft' });
  }

  async stats() {
    const [total, published, draft, archived, featured, pendingComments] = await Promise.all([
      blogRepository.findMany({}, { limit: 1 }).then((r) => r.total),
      blogRepository.findMany({ status: 'published' }, { limit: 1 }).then((r) => r.total),
      blogRepository.findMany({ status: 'draft' }, { limit: 1 }).then((r) => r.total),
      blogRepository.findMany({ status: 'archived' }, { limit: 1 }).then((r) => r.total),
      blogRepository.findMany({ isFeatured: true }, { limit: 1 }).then((r) => r.total),
      blogCommentRepository.count({ status: 'pending' }),
    ]);
    return { total, published, draft, archived, featured, pendingComments };
  }

  async bulk(ids, action) {
    const uniqueIds = [...new Set((ids || []).filter(Boolean))];
    if (!uniqueIds.length) throw new ValidationError('No blog ids provided');
    let affected = 0;
    for (const id of uniqueIds) {
      if (action === 'delete') {
        await this.remove(id);
        affected += 1;
      } else if (action === 'publish') {
        await this.publish(id);
        affected += 1;
      } else if (action === 'unpublish') {
        await this.unpublish(id);
        affected += 1;
      } else if (action === 'feature') {
        await this.update(id, { isFeatured: true });
        affected += 1;
      } else if (action === 'unfeature') {
        await this.update(id, { isFeatured: false });
        affected += 1;
      } else {
        throw new ValidationError('Invalid bulk action');
      }
    }
    return { affected };
  }
}

export default new AdminBlogService();
