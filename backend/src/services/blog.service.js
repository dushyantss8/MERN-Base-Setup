import blogRepository from '../repositories/blog.repository.js';
import { AuthorizationError, NotFoundError, ValidationError } from '../utils/AppError.js';
import { estimateReadingTime, slugify } from '../utils/slug.js';

const normalizeList = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return [...new Set(value.map((item) => String(item).trim().toLowerCase()).filter(Boolean))];
  }
  return String(value)
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
};

class BlogService {
  async ensureUniqueSlug(baseSlug, excludeId = null) {
    let slug = slugify(baseSlug);
    let suffix = 0;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const candidate = suffix === 0 ? slug : `${slug}-${suffix}`;
      const existing = await blogRepository.findOne({
        slug: candidate,
        ...(excludeId ? { _id: { $ne: excludeId } } : {}),
      });
      if (!existing) return candidate;
      suffix += 1;
    }
  }

  buildPayload(data, { existing } = {}) {
    const title = data.title ?? existing?.title ?? 'Untitled';
    const content = data.content ?? existing?.content ?? '';
    const status = data.status ?? existing?.status ?? 'draft';

    const payload = {
      title,
      excerpt: data.excerpt ?? existing?.excerpt ?? '',
      content,
      categories: data.categories !== undefined ? normalizeList(data.categories) : existing?.categories,
      tags: data.tags !== undefined ? normalizeList(data.tags) : existing?.tags,
      seoTitle: data.seoTitle ?? existing?.seoTitle ?? '',
      metaDescription: data.metaDescription ?? existing?.metaDescription ?? '',
      canonicalUrl: data.canonicalUrl ?? existing?.canonicalUrl ?? '',
      isFeatured: data.isFeatured ?? existing?.isFeatured ?? false,
      readingTimeMinutes: estimateReadingTime(content),
      status,
    };

    if (data.featuredImage !== undefined) payload.featuredImage = data.featuredImage;
    if (data.contentImages !== undefined) payload.contentImages = data.contentImages;

    if (status === 'published') {
      payload.publishedAt = existing?.publishedAt || new Date();
    }

    return payload;
  }

  async create(authorId, data) {
    const payload = this.buildPayload(data);
    const slugSource = data.slug || data.title || 'untitled';
    payload.slug = await this.ensureUniqueSlug(slugSource);
    payload.author = authorId;

    if (payload.status === 'published') {
      payload.publishedAt = new Date();
    }

    const blog = await blogRepository.create(payload);
    const populated = await blogRepository.findById(blog.id);
    return populated.toPublicObject();
  }

  async update(authorId, blogId, data) {
    const existing = await blogRepository.findById(blogId);
    if (!existing) throw new NotFoundError('Blog not found');
    if (String(existing.author._id || existing.author) !== String(authorId)) {
      throw new AuthorizationError('You can only edit your own blogs');
    }

    const payload = this.buildPayload(data, { existing });
    if (data.slug) {
      payload.slug = await this.ensureUniqueSlug(data.slug, blogId);
    }

    const updated = await blogRepository.updateById(blogId, payload);
    return updated.toPublicObject();
  }

  async remove(authorId, blogId) {
    const existing = await blogRepository.findById(blogId);
    if (!existing) throw new NotFoundError('Blog not found');
    if (String(existing.author._id || existing.author) !== String(authorId)) {
      throw new AuthorizationError('You can only delete your own blogs');
    }
    await blogRepository.deleteById(blogId);
    return { deleted: true };
  }

  async getMineById(authorId, blogId) {
    const blog = await blogRepository.findById(blogId);
    if (!blog) throw new NotFoundError('Blog not found');
    if (String(blog.author._id || blog.author) !== String(authorId)) {
      throw new AuthorizationError('You can only view your own blogs');
    }
    return blog.toPublicObject();
  }

  async listMine(authorId, query = {}) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
    const skip = (page - 1) * limit;
    const filter = { author: authorId };

    if (query.status) filter.status = query.status;
    if (query.search) filter.$text = { $search: query.search };

    const sort =
      query.sort === 'oldest'
        ? 'updatedAt'
        : query.sort === 'title'
          ? 'title'
          : '-updatedAt';

    const { items, total } = await blogRepository.findMany(filter, { skip, limit, sort });
    return {
      items: items.map((item) => item.toPublicObject()),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async listPublic(query = {}) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 12));
    const skip = (page - 1) * limit;
    const filter = { status: 'published' };

    if (query.category) filter.categories = String(query.category).toLowerCase();
    if (query.tag) filter.tags = String(query.tag).toLowerCase();
    if (query.featured === 'true') filter.isFeatured = true;
    if (query.search) filter.$text = { $search: query.search };

    let sort = '-publishedAt';
    if (query.sort === 'oldest') sort = 'publishedAt';
    if (query.sort === 'popular') sort = '-viewCount';

    const { items, total } = await blogRepository.findMany(filter, { skip, limit, sort });
    return {
      items: items.map((item) => item.toPublicObject()),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async getPublicBySlug(slug, { incrementView = true } = {}) {
    const blog = await blogRepository.findBySlug(slug);
    if (!blog || blog.status !== 'published') {
      throw new NotFoundError('Blog not found');
    }
    if (incrementView) {
      await blogRepository.incrementViews(blog.id);
      blog.viewCount += 1;
    }
    return blog.toPublicObject();
  }

  async getRelated(slug, limit = 3) {
    const blog = await blogRepository.findBySlug(slug);
    if (!blog) return [];

    const filter = {
      status: 'published',
      _id: { $ne: blog._id },
      $or: [
        { categories: { $in: blog.categories || [] } },
        { tags: { $in: blog.tags || [] } },
      ],
    };

    const { items } = await blogRepository.findMany(filter, {
      limit,
      sort: '-publishedAt',
    });

    if (items.length) return items.map((item) => item.toPublicObject());

    const fallback = await blogRepository.findMany(
      { status: 'published', _id: { $ne: blog._id } },
      { limit, sort: '-viewCount' }
    );
    return fallback.items.map((item) => item.toPublicObject());
  }

  async getAdjacent(slug) {
    const blog = await blogRepository.findBySlug(slug);
    if (!blog || blog.status !== 'published') {
      throw new NotFoundError('Blog not found');
    }

    const [prev] = (
      await blogRepository.findMany(
        { status: 'published', publishedAt: { $lt: blog.publishedAt } },
        { limit: 1, sort: '-publishedAt' }
      )
    ).items;

    const [next] = (
      await blogRepository.findMany(
        { status: 'published', publishedAt: { $gt: blog.publishedAt } },
        { limit: 1, sort: 'publishedAt' }
      )
    ).items;

    return {
      previous: prev ? { title: prev.title, slug: prev.slug } : null,
      next: next ? { title: next.title, slug: next.slug } : null,
    };
  }

  async getMeta() {
    const [categories, tags, featured] = await Promise.all([
      blogRepository.distinct('categories', { status: 'published' }),
      blogRepository.distinct('tags', { status: 'published' }),
      blogRepository.findMany(
        { status: 'published', isFeatured: true },
        { limit: 5, sort: '-publishedAt' }
      ),
    ]);

    const trending = await blogRepository.findMany(
      { status: 'published' },
      { limit: 5, sort: '-viewCount' }
    );

    const recent = await blogRepository.findMany(
      { status: 'published' },
      { limit: 5, sort: '-publishedAt' }
    );

    return {
      categories: categories.filter(Boolean).sort(),
      tags: tags.filter(Boolean).sort(),
      featured: featured.items.map((item) => item.toPublicObject()),
      trending: trending.items.map((item) => item.toPublicObject()),
      recent: recent.items.map((item) => item.toPublicObject()),
    };
  }

  async setFeaturedImage(authorId, blogId, path) {
    return this.update(authorId, blogId, { featuredImage: path });
  }

  async addContentImage(authorId, blogId, path) {
    const existing = await blogRepository.findById(blogId);
    if (!existing) throw new NotFoundError('Blog not found');
    if (String(existing.author._id || existing.author) !== String(authorId)) {
      throw new AuthorizationError('You can only edit your own blogs');
    }
    const images = [...(existing.contentImages || []), path];
    const updated = await blogRepository.updateById(blogId, { contentImages: images });
    return { url: path, blog: updated.toPublicObject() };
  }

  async publish(authorId, blogId) {
    return this.update(authorId, blogId, { status: 'published' });
  }

  async unpublish(authorId, blogId) {
    return this.update(authorId, blogId, { status: 'draft' });
  }

  async archive(authorId, blogId) {
    return this.update(authorId, blogId, { status: 'archived' });
  }
}

export default new BlogService();
