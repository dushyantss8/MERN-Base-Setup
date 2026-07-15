import adminBlogService from '../../services/adminBlog.service.js';
import blogCommentService from '../../services/blogComment.service.js';
import ApiResponse from '../../utils/ApiResponse.js';

class AdminBlogsController {
  async list(req, res) {
    const data = await adminBlogService.list(req.query);
    return ApiResponse.success(res, { message: 'Blogs retrieved', data });
  }

  async stats(req, res) {
    const data = await adminBlogService.stats();
    return ApiResponse.success(res, { message: 'Blog stats retrieved', data });
  }

  async getById(req, res) {
    const data = await adminBlogService.getById(req.params.id);
    return ApiResponse.success(res, { message: 'Blog retrieved', data });
  }

  async update(req, res) {
    const blog = await adminBlogService.update(req.params.id, req.body);
    return ApiResponse.success(res, { message: 'Blog updated', data: { blog } });
  }

  async remove(req, res) {
    await adminBlogService.remove(req.params.id);
    return ApiResponse.success(res, { message: 'Blog deleted', data: null });
  }

  async publish(req, res) {
    const blog = await adminBlogService.publish(req.params.id);
    return ApiResponse.success(res, { message: 'Blog published', data: { blog } });
  }

  async unpublish(req, res) {
    const blog = await adminBlogService.unpublish(req.params.id);
    return ApiResponse.success(res, { message: 'Blog unpublished', data: { blog } });
  }

  async bulk(req, res) {
    const data = await adminBlogService.bulk(req.body.ids, req.body.action);
    return ApiResponse.success(res, { message: 'Bulk action completed', data });
  }

  async listComments(req, res) {
    const data = await blogCommentService.adminList({
      ...req.query,
      blogId: req.params.id,
    });
    return ApiResponse.success(res, { message: 'Comments retrieved', data });
  }

  async listAllComments(req, res) {
    const data = await blogCommentService.adminList(req.query);
    return ApiResponse.success(res, { message: 'Comments retrieved', data });
  }

  async setCommentStatus(req, res) {
    const comment = await blogCommentService.setStatus(
      req.params.commentId,
      req.body.status,
      req.user.id
    );
    return ApiResponse.success(res, { message: 'Comment updated', data: { comment } });
  }

  async removeComment(req, res) {
    await blogCommentService.remove(req.params.commentId);
    return ApiResponse.success(res, { message: 'Comment deleted', data: null });
  }

  async bulkComments(req, res) {
    const data = await blogCommentService.bulk(req.body.ids, req.body.action, req.user.id);
    return ApiResponse.success(res, { message: 'Bulk comment action completed', data });
  }
}

export default new AdminBlogsController();
