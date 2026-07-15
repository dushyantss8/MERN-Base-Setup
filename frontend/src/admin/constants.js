export const ADMIN_STORAGE_KEYS = Object.freeze({
  ACCESS_TOKEN: 'af_admin_access_token',
  REFRESH_TOKEN: 'af_admin_refresh_token',
  USER: 'af_admin_user',
});

export const ADMIN_ROLES = Object.freeze({
  SUPER_ADMIN: 'super_admin',
});

/** Roles currently permitted to access the Admin Panel */
export const ADMIN_PANEL_ROLES = Object.freeze([ADMIN_ROLES.SUPER_ADMIN]);

export const ADMIN_ROUTES = Object.freeze({
  ROOT: '/admin',
  LOGIN: '/admin/login',
  DASHBOARD: '/admin',
  USERS: '/admin/users',
  BLOGS: '/admin/blogs',
  BLOG_DETAIL: '/admin/blogs/:id',
  FORBIDDEN: '/admin/forbidden',
  NOT_FOUND: '/admin/*',
});

export const ADMIN_NAV = Object.freeze([
  { to: ADMIN_ROUTES.DASHBOARD, label: 'Dashboard', icon: 'speedometer2', end: true },
  { to: ADMIN_ROUTES.USERS, label: 'Users', icon: 'people' },
  { to: ADMIN_ROUTES.BLOGS, label: 'Blogs', icon: 'journal-richtext' },
]);
