import adminService from '../../services/admin.service.js';
import ApiResponse from '../../utils/ApiResponse.js';

class AdminDashboardController {
  async getStats(_req, res) {
    const stats = await adminService.getDashboardStats();
    return ApiResponse.success(res, { message: 'Dashboard stats retrieved', data: { stats } });
  }

  async getRegistrationChart(req, res) {
    const chart = await adminService.getRegistrationChart(req.query);
    return ApiResponse.success(res, { message: 'Registration chart retrieved', data: { chart } });
  }

  async getUsersByRoleChart(_req, res) {
    const chart = await adminService.getUsersByRoleChart();
    return ApiResponse.success(res, { message: 'Users by role chart retrieved', data: { chart } });
  }

  async getUsersByStatusChart(_req, res) {
    const chart = await adminService.getUsersByStatusChart();
    return ApiResponse.success(res, { message: 'Users by status chart retrieved', data: { chart } });
  }

  async getActivityChart(req, res) {
    const chart = await adminService.getActivityChart(req.query);
    return ApiResponse.success(res, { message: 'Activity chart retrieved', data: { chart } });
  }

  async getRecentRegistrations(req, res) {
    const users = await adminService.getRecentRegistrations(Number(req.query.limit) || 8);
    return ApiResponse.success(res, { message: 'Recent registrations retrieved', data: { users } });
  }
}

export default new AdminDashboardController();
