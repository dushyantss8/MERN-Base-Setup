import { Router } from 'express';
import authController from '../controllers/auth.controller.js';
import validate from '../middlewares/validate.middleware.js';
import { authenticate, requireEmailVerified } from '../middlewares/auth.middleware.js';
import { authRateLimiter } from '../middlewares/rateLimit.middleware.js';
import { uploadImage } from '../middlewares/upload.middleware.js';
import {
  registerSchema,
  loginSchema,
  refreshSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  sendOtpSchema,
  verifyOtpSchema,
  updateProfileSchema,
} from '../validators/auth.validator.js';

const setAvatarFolder = (req, _res, next) => {
  req.uploadFolder = 'avatars';
  next();
};

const router = Router();

/**
 * @openapi
 * tags:
 *   name: Auth
 *   description: Authentication & account management
 */

router.post('/register', authRateLimiter, validate(registerSchema), authController.register);
router.post('/login', authRateLimiter, validate(loginSchema), authController.login);
router.post('/refresh', validate(refreshSchema), authController.refresh);
router.post('/logout', authenticate, authController.logout);
router.post('/forgot-password', authRateLimiter, validate(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', authRateLimiter, validate(resetPasswordSchema), authController.resetPassword);
router.post('/verify-email', validate(verifyEmailSchema), authController.verifyEmail);
router.post('/resend-verification', authenticate, authRateLimiter, authController.resendVerification);
router.post('/otp/send', authRateLimiter, validate(sendOtpSchema), authController.sendOtp);
router.post('/otp/verify', authRateLimiter, validate(verifyOtpSchema), authController.verifyOtp);
router.get('/me', authenticate, authController.me);
router.patch('/me', authenticate, requireEmailVerified, validate(updateProfileSchema), authController.updateMe);
router.post('/avatar', authenticate, requireEmailVerified, setAvatarFolder, uploadImage, authController.uploadAvatar);

export default router;
