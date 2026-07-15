import { AuthenticationError, AuthorizationError } from '../utils/AppError.js';
import { ADMIN_PANEL_ROLES, PERMISSIONS } from '../constants/index.js';
import { canAccessAdminPanel, userHasPermissions } from '../utils/permissions.js';
import logger from '../utils/logger.js';

/**
 * Ensures the authenticated user may access Admin Panel routes.
 * Currently limited to ADMIN_PANEL_ROLES (Super Admin). Expand that constant
 * (or role permissions) when introducing additional admin roles.
 */
const requireAdminPanelAccess = (req, _res, next) => {
  if (!req.user) {
    throw new AuthenticationError();
  }

  if (!canAccessAdminPanel(req.user)) {
    logger.warn('Admin panel access denied', {
      userId: req.user.id,
      role: req.user.role,
      allowedRoles: ADMIN_PANEL_ROLES,
    });
    throw new AuthorizationError('Admin panel access is restricted to Super Admin users');
  }

  next();
};

const requireAdminPermissions =
  (...permissions) =>
  (req, _res, next) => {
    if (!req.user) {
      throw new AuthenticationError();
    }

    if (!canAccessAdminPanel(req.user)) {
      throw new AuthorizationError('Admin panel access is restricted to Super Admin users');
    }

    if (permissions.length && !userHasPermissions(req.user, ...permissions)) {
      throw new AuthorizationError(`Missing permissions: ${permissions.join(', ')}`);
    }

    next();
  };

const requireDashboardAccess = requireAdminPermissions(PERMISSIONS.DASHBOARD_READ);
const requireUserRead = requireAdminPermissions(PERMISSIONS.USER_READ);
const requireUserWrite = requireAdminPermissions(PERMISSIONS.USER_WRITE);
const requireUserDelete = requireAdminPermissions(PERMISSIONS.USER_DELETE);
const requireBlogRead = requireAdminPermissions(PERMISSIONS.BLOG_READ);
const requireBlogWrite = requireAdminPermissions(PERMISSIONS.BLOG_WRITE);
const requireBlogDelete = requireAdminPermissions(PERMISSIONS.BLOG_DELETE);
const requireCommentModerate = requireAdminPermissions(PERMISSIONS.COMMENT_MODERATE);

export {
  requireAdminPanelAccess,
  requireAdminPermissions,
  requireDashboardAccess,
  requireUserRead,
  requireUserWrite,
  requireUserDelete,
  requireBlogRead,
  requireBlogWrite,
  requireBlogDelete,
  requireCommentModerate,
};
