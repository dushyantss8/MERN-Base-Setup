import adminService from '../../services/admin.service.js';
import ApiResponse from '../../utils/ApiResponse.js';

class AdminUsersController {
  async list(req, res) {
    const result = await adminService.listUsers(req.query);
    return ApiResponse.success(res, {
      message: 'Users retrieved',
      data: result,
    });
  }

  async getById(req, res) {
    const user = await adminService.getUserById(req.params.id);
    return ApiResponse.success(res, { message: 'User retrieved', data: { user } });
  }

  async update(req, res) {
    const user = await adminService.updateUser(req.params.id, req.body, req.user);
    return ApiResponse.success(res, { message: 'User updated', data: { user } });
  }

  async remove(req, res) {
    const result = await adminService.deleteUser(req.params.id, req.user);
    return ApiResponse.success(res, { message: 'User deleted', data: result });
  }

  async bulk(req, res) {
    const result = await adminService.bulkUpdateUsers(req.body, req.user);
    return ApiResponse.success(res, { message: 'Bulk action completed', data: result });
  }
}

export default new AdminUsersController();
