import { ROLE_PERMISSIONS, ADMIN_PANEL_ROLES } from '../constants/index.js';

export const resolveUserPermissions = (user) => {
  const rolePerms = ROLE_PERMISSIONS[user?.role] || [];
  return [...new Set([...rolePerms, ...(user?.permissions || [])])];
};

export const userHasPermissions = (user, ...required) => {
  if (!user || !required.length) return false;
  const granted = resolveUserPermissions(user);
  return required.every((permission) => granted.includes(permission));
};

/**
 * Panel access is gated by ADMIN_PANEL_ROLES (currently Super Admin only).
 * To onboard additional admin roles later, add them to ADMIN_PANEL_ROLES
 * and grant the relevant ROLE_PERMISSIONS entries.
 */
export const canAccessAdminPanel = (user) => {
  if (!user) return false;
  return ADMIN_PANEL_ROLES.includes(user.role);
};

export default {
  resolveUserPermissions,
  userHasPermissions,
  canAccessAdminPanel,
};
