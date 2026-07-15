import blogCommentRepository from '../repositories/blogComment.repository.js';
import blogRepository from '../repositories/blog.repository.js';
import { NotFoundError, ValidationError } from '../utils/AppError.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class BlogCommentService {
  async create({ blogId, user, body, guestName, guestEmail, guestWebsite, ipAddress, userAgent }) {
    const blog = await blogRepository.findById(blogId);
    if (!blog || blog.status !== 'published') {
      throw new NotFoundError('Blog not found');
    }

    const payload = {
      blog: blogId,
      body: String(body || '').trim(),
      status: 'pending',
      ipAddress: ipAddress || '',
      userAgent: userAgent || '',
    };

    if (!payload.body || payload.body.length < 3) {
      throw new ValidationError('Comment must be at least 3 characters');
    }

    if (user) {
      payload.author = user.id || user._id;
    } else {
      const name = String(guestName || '').trim();
      const email = String(guestEmail || '').trim().toLowerCase();
      if (name.length < 2) throw new ValidationError('Full name is required');
      if (!EMAIL_RE.test(email)) throw new ValidationError('A valid email is required');
      payload.guestName = name;
      payload.guestEmail = email;
      if (guestWebsite) payload.guestWebsite = String(guestWebsite).trim();
    }

    const comment = await blogCommentRepository.create(payload);
    const populated = await blogCommentRepository.findById(comment.id);
    return {
      comment: populated.toAdminObject(),
      message: 'Thank you! Your comment has been submitted successfully and is awaiting moderation.',
    };
  }

  async listApproved(blogId, query = {}) {
    const blog = await blogRepository.findById(blogId);
    if (!blog || blog.status !== 'published') {
      throw new NotFoundError('Blog not found');
    }

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
    const skip = (page - 1) * limit;

    const { items, total } = await blogCommentRepository.findMany(
      { blog: blogId, status: 'approved' },
      { skip, limit, sort: '-createdAt' }
    );

    return {
      items: items.map((item) => item.toPublicObject()),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    };
  }

  async listApprovedBySlug(slug, query = {}) {
    const blog = await blogRepository.findBySlug(slug);
    if (!blog || blog.status !== 'published') {
      throw new NotFoundError('Blog not found');
    }
    return this.listApproved(blog.id, query);
  }

  async adminList(query = {}) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const skip = (page - 1) * limit;
    const filter = {};

    if (query.status) filter.status = query.status;
    if (query.blogId) filter.blog = query.blogId;
    if (query.search) {
      filter.$or = [
        { body: { $regex: query.search, $options: 'i' } },
        { guestName: { $regex: query.search, $options: 'i' } },
        { guestEmail: { $regex: query.search, $options: 'i' } },
      ];
    }

    const { items, total } = await blogCommentRepository.findMany(filter, {
      skip,
      limit,
      sort: query.sort === 'oldest' ? 'createdAt' : '-createdAt',
    });

    return {
      items: items.map((item) => item.toAdminObject()),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    };
  }

  async setStatus(id, status, moderatorId) {
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      throw new ValidationError('Invalid comment status');
    }
    const existing = await blogCommentRepository.findById(id);
    if (!existing) throw new NotFoundError('Comment not found');

    const updated = await blogCommentRepository.updateById(id, {
      status,
      moderatedBy: moderatorId,
      moderatedAt: new Date(),
    });
    return updated.toAdminObject();
  }

  async remove(id) {
    const existing = await blogCommentRepository.findById(id);
    if (!existing) throw new NotFoundError('Comment not found');
    await blogCommentRepository.deleteById(id);
    return { deleted: true };
  }

  async bulk(ids, action, moderatorId) {
    const uniqueIds = [...new Set((ids || []).filter(Boolean))];
    if (!uniqueIds.length) throw new ValidationError('No comment ids provided');

    let affected = 0;
    for (const id of uniqueIds) {
      if (action === 'delete') {
        await this.remove(id);
        affected += 1;
      } else if (action === 'approve') {
        await this.setStatus(id, 'approved', moderatorId);
        affected += 1;
      } else if (action === 'reject') {
        await this.setStatus(id, 'rejected', moderatorId);
        affected += 1;
      } else {
        throw new ValidationError('Invalid bulk action');
      }
    }
    return { affected };
  }
}

export default new BlogCommentService();
