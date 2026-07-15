import crypto from 'crypto';
import config from '../config/index.js';
import userRepository from '../repositories/user.repository.js';
import emailService from './email.service.js';
import { generateTokenPair, verifyRefreshToken, signAccessToken } from '../utils/jwt.js';
import { generateOtp, generateRandomString } from '../utils/random.js';
import { addMinutes } from '../utils/date.js';
import {
  AuthenticationError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../utils/AppError.js';
import { COOKIE_OPTIONS, OTP_EXPIRY_MINUTES } from '../constants/index.js';
import logger from '../utils/logger.js';

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

class AuthService {
  getCookieOptions(maxAgeMs) {
    return {
      ...COOKIE_OPTIONS,
      maxAge: maxAgeMs,
    };
  }

  async register({ name, email, password }) {
    const existing = await userRepository.findByEmail(email);
    if (existing) {
      throw new ConflictError('Email is already registered');
    }

    const verificationToken = generateRandomString(48);
    const user = await userRepository.create({
      name,
      email,
      password,
      emailVerificationToken: hashToken(verificationToken),
      emailVerificationExpires: addMinutes(new Date(), 24 * 60),
    });

    try {
      await emailService.sendWelcomeVerification({
        to: user.email,
        name: user.name,
        token: verificationToken,
      });
    } catch (err) {
      logger.warn('Post-registration email failed', { error: err.message });
    }

    logger.info('User registered', { userId: user.id, email: user.email });

    const tokens = generateTokenPair({ sub: user.id, role: user.role });
    await this._persistRefreshToken(user, tokens.refreshToken);

    return { user: user.toSafeObject(), tokens };
  }

  async login({ email, password, userAgent }) {
    const user = await userRepository.findByEmail(email, {
      withPassword: true,
      withRefreshTokens: true,
    });

    if (!user || !(await user.comparePassword(password))) {
      logger.warn('Failed login attempt', { email });
      throw new AuthenticationError('Invalid email or password');
    }

    if (!user.isActive) {
      throw new AuthenticationError('Account is deactivated');
    }

    user.lastLoginAt = new Date();
    const tokens = generateTokenPair({ sub: user.id, role: user.role });
    await this._persistRefreshToken(user, tokens.refreshToken, userAgent);

    logger.info('User logged in', { userId: user.id, email: user.email });

    return { user: user.toSafeObject(), tokens };
  }

  async refreshTokens(refreshToken) {
    if (!refreshToken) {
      throw new AuthenticationError('Refresh token is required');
    }

    const decoded = verifyRefreshToken(refreshToken);
    const user = await userRepository.findById(decoded.sub, { withSecrets: true });

    if (!user || !user.isActive) {
      throw new AuthenticationError('User not found or inactive');
    }

    const hashed = hashToken(refreshToken);
    const stored = user.refreshTokens?.find((t) => t.token === hashed);

    if (!stored || (stored.expiresAt && stored.expiresAt < new Date())) {
      throw new AuthenticationError('Refresh token is invalid or expired');
    }

    // Rotate refresh token
    user.refreshTokens = user.refreshTokens.filter((t) => t.token !== hashed);
    const accessToken = signAccessToken({ sub: user.id, role: user.role });
    const { refreshToken: newRefresh } = generateTokenPair({ sub: user.id, role: user.role });
    await this._persistRefreshToken(user, newRefresh);

    return {
      accessToken,
      refreshToken: newRefresh,
      user: user.toSafeObject(),
    };
  }

  async logout(userId, refreshToken) {
    const user = await userRepository.findById(userId, { withSecrets: true });
    if (!user) return;

    if (refreshToken) {
      const hashed = hashToken(refreshToken);
      user.refreshTokens = (user.refreshTokens || []).filter((t) => t.token !== hashed);
    } else {
      user.refreshTokens = [];
    }

    await userRepository.save(user);
    logger.info('User logged out', { userId });
  }

  async forgotPassword(email) {
    const user = await userRepository.findByEmail(email, { withSecrets: true });
    if (!user) {
      // Do not reveal whether email exists
      return { message: 'If that email exists, a reset link has been sent' };
    }

    const resetToken = generateRandomString(48);
    user.passwordResetToken = hashToken(resetToken);
    user.passwordResetExpires = addMinutes(new Date(), 60);
    await userRepository.save(user);

    try {
      await emailService.sendPasswordReset({
        to: user.email,
        name: user.name,
        token: resetToken,
      });
    } catch (err) {
      user.passwordResetToken = null;
      user.passwordResetExpires = null;
      await userRepository.save(user);
      throw err;
    }

    logger.info('Password reset requested', { userId: user.id });
    return { message: 'If that email exists, a reset link has been sent' };
  }

  async resetPassword({ token, password }) {
    const hashed = hashToken(token);
    const user = await userRepository.findOne(
      {
        passwordResetToken: hashed,
        passwordResetExpires: { $gt: new Date() },
      },
      { withSecrets: true }
    );

    if (!user) {
      throw new ValidationError('Password reset token is invalid or has expired');
    }

    user.password = password;
    user.passwordResetToken = null;
    user.passwordResetExpires = null;
    user.refreshTokens = [];
    await userRepository.save(user);

    logger.info('Password reset completed', { userId: user.id });
    return { message: 'Password has been reset successfully' };
  }

  async verifyEmail(token) {
    const hashed = hashToken(token);
    const user = await userRepository.findOne(
      {
        emailVerificationToken: hashed,
        emailVerificationExpires: { $gt: new Date() },
      },
      { withSecrets: true }
    );

    if (!user) {
      throw new ValidationError('Verification token is invalid or has expired');
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationExpires = null;
    await userRepository.save(user);

    logger.info('Email verified', { userId: user.id });
    return { user: user.toSafeObject() };
  }

  async resendVerification(userId) {
    const user = await userRepository.findById(userId, { withSecrets: true });
    if (!user) throw new NotFoundError('User not found');

    if (user.isEmailVerified) {
      return { alreadyVerified: true, message: 'Email is already verified' };
    }

    const verificationToken = generateRandomString(48);
    user.emailVerificationToken = hashToken(verificationToken);
    user.emailVerificationExpires = addMinutes(new Date(), 24 * 60);
    await userRepository.save(user);

    await emailService.sendWelcomeVerification({
      to: user.email,
      name: user.name,
      token: verificationToken,
    });

    logger.info('Verification email resent', { userId: user.id });
    return { message: 'Verification email sent' };
  }

  async sendOtp(email) {
    const user = await userRepository.findByEmail(email, { withSecrets: true });
    if (!user) {
      return { message: 'If that email exists, an OTP has been sent' };
    }

    const otp = generateOtp(6);
    user.otp = hashToken(otp);
    user.otpExpires = addMinutes(new Date(), OTP_EXPIRY_MINUTES);
    await userRepository.save(user);

    try {
      await emailService.sendOtp({ to: user.email, name: user.name, otp });
    } catch (err) {
      logger.warn('OTP email failed', { error: err.message });
    }

    return { message: 'If that email exists, an OTP has been sent' };
  }

  async verifyOtp({ email, otp }) {
    const user = await userRepository.findByEmail(email, { withSecrets: true });
    if (!user || !user.otp || !user.otpExpires || user.otpExpires < new Date()) {
      throw new ValidationError('OTP is invalid or has expired');
    }

    if (user.otp !== hashToken(otp)) {
      throw new ValidationError('OTP is invalid or has expired');
    }

    user.otp = null;
    user.otpExpires = null;
    user.isEmailVerified = true;
    await userRepository.save(user);

    return { user: user.toSafeObject() };
  }

  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw new NotFoundError('User not found');
    return user.toSafeObject();
  }

  async updateProfile(userId, data) {
    const payload = {};
    if (data.name !== undefined) payload.name = data.name;
    if (data.avatar !== undefined) payload.avatar = data.avatar;

    const user = await userRepository.updateById(userId, payload);
    if (!user) throw new NotFoundError('User not found');
    return user.toSafeObject();
  }

  async _persistRefreshToken(user, refreshToken, userAgent = '') {
    const hashed = hashToken(refreshToken);
    const expiresMs = this._parseExpiryToMs(config.jwt.refreshExpiresIn);
    const entry = {
      token: hashed,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + expiresMs),
      userAgent,
    };

    user.refreshTokens = [...(user.refreshTokens || []), entry].slice(-10);
    await userRepository.save(user);
  }

  _parseExpiryToMs(expiresIn) {
    const match = String(expiresIn).match(/^(\d+)([smhd])$/);
    if (!match) return 7 * 24 * 60 * 60 * 1000;
    const value = Number(match[1]);
    const unit = match[2];
    const multipliers = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
    return value * multipliers[unit];
  }
}

export default new AuthService();
