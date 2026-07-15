import blogService from '../services/blog.service.js';
import ApiResponse from '../utils/ApiResponse.js';
import { ValidationError } from '../utils/AppError.js';

class BlogController {
  async listPublic(req, res) {
    const data = await blogService.listPublic(req.query);
    return ApiResponse.success(res, { message: 'Blogs retrieved', data });
  }

  async getMeta(req, res) {
    const data = await blogService.getMeta();
    return ApiResponse.success(res, { message: 'Blog meta retrieved', data });
  }

  async getBySlug(req, res) {
    const blog = await blogService.getPublicBySlug(req.params.slug);
    const [related, adjacent] = await Promise.all([
      blogService.getRelated(req.params.slug),
      blogService.getAdjacent(req.params.slug),
    ]);
    return ApiResponse.success(res, {
      message: 'Blog retrieved',
      data: { blog, related, adjacent },
    });
  }

  async listMine(req, res) {
    const data = await blogService.listMine(req.user.id, req.query);
    return ApiResponse.success(res, { message: 'Your blogs retrieved', data });
  }

  async getMine(req, res) {
    const blog = await blogService.getMineById(req.user.id, req.params.id);
    return ApiResponse.success(res, { message: 'Blog retrieved', data: { blog } });
  }

  async create(req, res) {
    const blog = await blogService.create(req.user.id, req.body);
    return ApiResponse.created(res, { message: 'Blog created', data: { blog } });
  }

  async update(req, res) {
    const blog = await blogService.update(req.user.id, req.params.id, req.body);
    return ApiResponse.success(res, { message: 'Blog updated', data: { blog } });
  }

  async remove(req, res) {
    await blogService.remove(req.user.id, req.params.id);
    return ApiResponse.success(res, { message: 'Blog deleted', data: null });
  }

  async publish(req, res) {
    const blog = await blogService.publish(req.user.id, req.params.id);
    return ApiResponse.success(res, { message: 'Blog published', data: { blog } });
  }

  async unpublish(req, res) {
    const blog = await blogService.unpublish(req.user.id, req.params.id);
    return ApiResponse.success(res, { message: 'Blog unpublished', data: { blog } });
  }

  async archive(req, res) {
    const blog = await blogService.archive(req.user.id, req.params.id);
    return ApiResponse.success(res, { message: 'Blog archived', data: { blog } });
  }

  async uploadFeatured(req, res) {
    if (!req.file) throw new ValidationError('Image file is required');
    const path = `/uploads/blogs/${req.file.filename}`;
    const blog = await blogService.setFeaturedImage(req.user.id, req.params.id, path);
    return ApiResponse.success(res, {
      message: 'Featured image updated',
      data: { blog, url: path },
    });
  }

  async uploadContentImage(req, res) {
    if (!req.file) throw new ValidationError('Image file is required');
    const path = `/uploads/blogs/${req.file.filename}`;
    const data = await blogService.addContentImage(req.user.id, req.params.id, path);
    return ApiResponse.success(res, {
      message: 'Content image uploaded',
      data,
    });
  }
}

export default new BlogController();
