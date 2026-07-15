import { verifyAccessToken } from '../utils/jwt.js';
import { AuthenticationError, AuthorizationError } from '../utils/AppError.js';
import { ROLE_PERMISSIONS } from '../constants/index.js';
import User from '../models/user.model.js';
import logger from '../utils/logger.js';

const authenticate = async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  let token = null;

  if (authHeader?.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    throw new AuthenticationError('Access token is required');
  }

  const decoded = verifyAccessToken(token);
  const user = await User.findById(decoded.sub).select('-password');

  if (!user || !user.isActive) {
    throw new AuthenticationError('User no longer exists or is deactivated');
  }

  req.user = user;
  req.tokenPayload = decoded;
  next();
};

const requireEmailVerified = (req, _res, next) => {
  if (!req.user) {
    throw new AuthenticationError();
  }
  if (!req.user.isEmailVerified) {
    throw new AuthorizationError('Please verify your email before continuing');
  }
  next();
};

const optionalAuth = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;
    let token = null;

    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (token) {
      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.sub).select('-password');
      if (user?.isActive) {
        req.user = user;
        req.tokenPayload = decoded;
      }
    }
  } catch {
    // optional – ignore invalid tokens
  }
  next();
};

const authorize =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user) {
      throw new AuthenticationError();
    }
    if (roles.length && !roles.includes(req.user.role)) {
      logger.warn('Authorization denied', {
        userId: req.user.id,
        role: req.user.role,
        required: roles,
      });
      throw new AuthorizationError();
    }
    next();
  };

const requirePermissions =
  (...permissions) =>
  (req, _res, next) => {
    if (!req.user) {
      throw new AuthenticationError();
    }

    const rolePerms = ROLE_PERMISSIONS[req.user.role] || [];
    const userPerms = [...new Set([...rolePerms, ...(req.user.permissions || [])])];
    const missing = permissions.filter((p) => !userPerms.includes(p));

    if (missing.length) {
      throw new AuthorizationError(`Missing permissions: ${missing.join(', ')}`);
    }

    next();
  };

export { authenticate, requireEmailVerified, optionalAuth, authorize, requirePermissions };
