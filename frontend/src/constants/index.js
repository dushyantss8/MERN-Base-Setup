export const STORAGE_KEYS = Object.freeze({
  ACCESS_TOKEN: 'af_access_token',
  REFRESH_TOKEN: 'af_refresh_token',
  THEME: 'af_theme',
  USER: 'af_user',
});

export const THEMES = Object.freeze({
  LIGHT: 'light',
  DARK: 'dark',
});

export const ROUTES = Object.freeze({
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_EMAIL: '/verify-email',
  VERIFY_PENDING: '/verify-email/pending',
  DASHBOARD: '/app',
  PROFILE: '/app/profile',
  SETTINGS: '/app/settings',
  APP_BLOGS: '/app/blogs',
  APP_BLOG_NEW: '/app/blogs/new',
  APP_BLOG_EDIT: '/app/blogs/:id/edit',
  BLOGS: '/blogs',
  BLOG_DETAIL: '/blogs/:slug',
  ADMIN: '/admin',
  ADMIN_LOGIN: '/admin/login',
  NOT_FOUND: '*',
});
