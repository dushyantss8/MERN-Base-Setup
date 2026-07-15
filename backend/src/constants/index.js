export const ROLES = Object.freeze({
  USER: 'user',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
});

/**
 * Roles allowed to access the Admin Panel.
 * Expand this list when introducing additional admin roles.
 */
export const ADMIN_PANEL_ROLES = Object.freeze([ROLES.SUPER_ADMIN]);

export const PERMISSIONS = Object.freeze({
  USER_READ: 'user:read',
  USER_WRITE: 'user:write',
  USER_DELETE: 'user:delete',
  ADMIN_ACCESS: 'admin:access',
  DASHBOARD_READ: 'dashboard:read',
  ANALYTICS_READ: 'analytics:read',
  ROLE_READ: 'role:read',
  ROLE_WRITE: 'role:write',
  SETTINGS_READ: 'settings:read',
  SETTINGS_WRITE: 'settings:write',
  BLOG_READ: 'blog:read',
  BLOG_WRITE: 'blog:write',
  BLOG_DELETE: 'blog:delete',
  COMMENT_MODERATE: 'comment:moderate',
});

export const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.USER]: [PERMISSIONS.USER_READ, PERMISSIONS.SETTINGS_READ],
  [ROLES.ADMIN]: [
    PERMISSIONS.USER_READ,
    PERMISSIONS.USER_WRITE,
    PERMISSIONS.ADMIN_ACCESS,
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.ANALYTICS_READ,
    PERMISSIONS.SETTINGS_READ,
    PERMISSIONS.SETTINGS_WRITE,
  ],
  [ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),
});

export const ROLE_META = Object.freeze({
  [ROLES.USER]: {
    name: 'User',
    description: 'Standard customer-facing application user',
    isSystem: true,
  },
  [ROLES.ADMIN]: {
    name: 'Admin',
    description: 'Administrative role reserved for future admin panel access',
    isSystem: true,
  },
  [ROLES.SUPER_ADMIN]: {
    name: 'Super Admin',
    description: 'Full access to the Admin Panel and all system operations',
    isSystem: true,
  },
});

export const PERMISSION_META = Object.freeze([
  { slug: PERMISSIONS.USER_READ, name: 'Read Users', module: 'users', description: 'View user records' },
  { slug: PERMISSIONS.USER_WRITE, name: 'Write Users', module: 'users', description: 'Create and update users' },
  { slug: PERMISSIONS.USER_DELETE, name: 'Delete Users', module: 'users', description: 'Delete user records' },
  { slug: PERMISSIONS.ADMIN_ACCESS, name: 'Admin Access', module: 'admin', description: 'Access the admin panel' },
  {
    slug: PERMISSIONS.DASHBOARD_READ,
    name: 'Read Dashboard',
    module: 'dashboard',
    description: 'View dashboard statistics',
  },
  {
    slug: PERMISSIONS.ANALYTICS_READ,
    name: 'Read Analytics',
    module: 'analytics',
    description: 'View analytics and charts',
  },
  { slug: PERMISSIONS.ROLE_READ, name: 'Read Roles', module: 'roles', description: 'View roles and permissions' },
  { slug: PERMISSIONS.ROLE_WRITE, name: 'Write Roles', module: 'roles', description: 'Manage roles and permissions' },
  { slug: PERMISSIONS.SETTINGS_READ, name: 'Read Settings', module: 'settings', description: 'View settings' },
  { slug: PERMISSIONS.SETTINGS_WRITE, name: 'Write Settings', module: 'settings', description: 'Update settings' },
  { slug: PERMISSIONS.BLOG_READ, name: 'Read Blogs', module: 'blogs', description: 'View all blogs in admin' },
  { slug: PERMISSIONS.BLOG_WRITE, name: 'Write Blogs', module: 'blogs', description: 'Edit and publish blogs' },
  { slug: PERMISSIONS.BLOG_DELETE, name: 'Delete Blogs', module: 'blogs', description: 'Delete blogs' },
  {
    slug: PERMISSIONS.COMMENT_MODERATE,
    name: 'Moderate Comments',
    module: 'comments',
    description: 'Approve, reject, and delete comments',
  },
]);

export const TOKEN_TYPES = Object.freeze({
  ACCESS: 'access',
  REFRESH: 'refresh',
  RESET: 'reset',
  VERIFY: 'verify',
});

export const FILE_TYPES = Object.freeze({
  IMAGE: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  DOCUMENT: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
  ],
});

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export const OTP_EXPIRY_MINUTES = 10;

export const COOKIE_OPTIONS = Object.freeze({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  path: '/',
});
