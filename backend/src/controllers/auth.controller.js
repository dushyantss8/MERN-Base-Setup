import { StatusCodes } from 'http-status-codes';
import authService from '../services/auth.service.js';
import ApiResponse from '../utils/ApiResponse.js';
import config from '../config/index.js';
import { ValidationError } from '../utils/AppError.js';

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

class AuthController {
  async register(req, res) {
    const result = await authService.register(req.body);
    setAuthCookies(res, result.tokens);
    return ApiResponse.created(res, {
      message: 'Registration successful',
      data: {
        user: result.user,
        accessToken: result.tokens.accessToken,
        refreshToken: result.tokens.refreshToken,
      },
    });
  }

  async login(req, res) {
    const result = await authService.login({
      ...req.body,
      userAgent: req.get('user-agent'),
    });
    setAuthCookies(res, result.tokens);
    return ApiResponse.success(res, {
      message: 'Login successful',
      data: {
        user: result.user,
        accessToken: result.tokens.accessToken,
        refreshToken: result.tokens.refreshToken,
      },
    });
  }

  async refresh(req, res) {
    const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;
    const result = await authService.refreshTokens(refreshToken);
    setAuthCookies(res, {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
    return ApiResponse.success(res, {
      message: 'Token refreshed',
      data: {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        user: result.user,
      },
    });
  }

  async logout(req, res) {
    const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;
    if (req.user) {
      await authService.logout(req.user.id, refreshToken);
    }
    clearAuthCookies(res);
    return ApiResponse.success(res, { message: 'Logged out successfully', data: null });
  }

  async forgotPassword(req, res) {
    const result = await authService.forgotPassword(req.body.email);
    return ApiResponse.success(res, { message: result.message, data: null });
  }

  async resetPassword(req, res) {
    const result = await authService.resetPassword(req.body);
    clearAuthCookies(res);
    return ApiResponse.success(res, { message: result.message, data: null });
  }

  async verifyEmail(req, res) {
    const result = await authService.verifyEmail(req.body.token);
    return ApiResponse.success(res, {
      message: 'Email verified successfully',
      data: { user: result.user },
    });
  }

  async resendVerification(req, res) {
    const result = await authService.resendVerification(req.user.id);
    return ApiResponse.success(res, {
      message: result.message,
      data: result,
    });
  }

  async sendOtp(req, res) {
    const result = await authService.sendOtp(req.body.email);
    return ApiResponse.success(res, { message: result.message, data: null });
  }

  async verifyOtp(req, res) {
    const result = await authService.verifyOtp(req.body);
    return ApiResponse.success(res, {
      message: 'OTP verified successfully',
      data: { user: result.user },
    });
  }

  async me(req, res) {
    const user = await authService.getProfile(req.user.id);
    return ApiResponse.success(res, { message: 'Profile retrieved', data: { user } });
  }

  async updateMe(req, res) {
    const user = await authService.updateProfile(req.user.id, req.body);
    return ApiResponse.success(res, { message: 'Profile updated', data: { user } });
  }

  async uploadAvatar(req, res) {
    if (!req.file) {
      throw new ValidationError('Image file is required');
    }

    const avatar = `/uploads/avatars/${req.file.filename}`;
    const user = await authService.updateProfile(req.user.id, { avatar });
    return ApiResponse.success(res, { message: 'Avatar updated', data: { user } });
  }

  async health(_req, res) {
    return ApiResponse.success(res, {
      statusCode: StatusCodes.OK,
      message: 'Auth service healthy',
      data: { app: config.appName, env: config.nodeEnv },
    });
  }
}

export default new AuthController();
