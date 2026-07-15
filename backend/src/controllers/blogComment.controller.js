import blogCommentService from '../services/blogComment.service.js';
import blogRepository from '../repositories/blog.repository.js';
import ApiResponse from '../utils/ApiResponse.js';
import { NotFoundError } from '../utils/AppError.js';

class BlogCommentController {
  async create(req, res) {
    const result = await blogCommentService.create({
      blogId: req.params.blogId,
      user: req.user || null,
      body: req.body.body,
      guestName: req.body.guestName,
      guestEmail: req.body.guestEmail,
      guestWebsite: req.body.guestWebsite,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });
    return ApiResponse.created(res, {
      message: result.message,
      data: { comment: result.comment },
    });
  }

  async createBySlug(req, res) {
    const blog = await blogRepository.findBySlug(req.params.slug);
    if (!blog || blog.status !== 'published') {
      throw new NotFoundError('Blog not found');
    }
    const result = await blogCommentService.create({
      blogId: blog.id,
      user: req.user || null,
      body: req.body.body,
      guestName: req.body.guestName,
      guestEmail: req.body.guestEmail,
      guestWebsite: req.body.guestWebsite,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });
    return ApiResponse.created(res, {
      message: result.message,
      data: { comment: result.comment },
    });
  }

  async listApprovedBySlug(req, res) {
    const data = await blogCommentService.listApprovedBySlug(req.params.slug, req.query);
    return ApiResponse.success(res, { message: 'Comments retrieved', data });
  }
}

export default new BlogCommentController();
