import adminService from '../../services/admin.service.js';
import ApiResponse from '../../utils/ApiResponse.js';
import authService from '../../services/auth.service.js';

const setAuthCookies = (res, tokens) => {
  const accessMaxAge = 15 * 60 * 1000;
  const refreshMaxAge = 7 * 24 * 60 * 60 * 1000;

  res.cookie('accessToken', tokens.accessToken, authService.getCookieOptions(accessMaxAge));
  res.cookie('refreshToken', tokens.refreshToken, {
    ...authService.getCookieOptions(refreshMaxAge),
    path: '/api/v1/auth',
  });
};

const clearAuthCookies = (res) => {
  res.clearCookie('accessToken', { path: '/' });
  res.clearCookie('refreshToken', { path: '/api/v1/auth' });
};

class AdminAuthController {
  async login(req, res) {
    const result = await adminService.login({
      ...req.body,
      userAgent: req.get('user-agent'),
    });
    setAuthCookies(res, result.tokens);
    return ApiResponse.success(res, {
      message: 'Admin login successful',
      data: {
        user: result.user,
        accessToken: result.tokens.accessToken,
        refreshToken: result.tokens.refreshToken,
      },
    });
  }

  async logout(req, res) {
    const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;
    if (req.user) {
      await adminService.logout(req.user.id, refreshToken);
    }
    clearAuthCookies(res);
    return ApiResponse.success(res, { message: 'Logged out successfully', data: null });
  }

  async me(req, res) {
    const user = await adminService.getProfile(req.user.id);
    return ApiResponse.success(res, { message: 'Admin profile retrieved', data: { user } });
  }
}

export default new AdminAuthController();
