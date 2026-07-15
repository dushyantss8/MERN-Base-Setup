import { Router } from 'express';
import validate from '../middlewares/validate.middleware.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import {
  requireAdminPanelAccess,
  requireDashboardAccess,
  requireUserRead,
  requireUserWrite,
  requireUserDelete,
  requireBlogRead,
  requireBlogWrite,
  requireBlogDelete,
  requireCommentModerate,
} from '../middlewares/admin.middleware.js';
import adminAuthController from '../controllers/admin/auth.controller.js';
import adminDashboardController from '../controllers/admin/dashboard.controller.js';
import adminUsersController from '../controllers/admin/users.controller.js';
import adminBlogsController from '../controllers/admin/blogs.controller.js';
import {
  adminLoginSchema,
  adminUserListSchema,
  adminUserIdSchema,
  adminUpdateUserSchema,
  adminBulkUsersSchema,
  adminChartQuerySchema,
  adminRecentQuerySchema,
  adminBlogListSchema,
  adminBlogIdSchema,
  adminBlogUpdateSchema,
  adminBlogBulkSchema,
  adminCommentListSchema,
  adminCommentIdSchema,
  adminCommentStatusSchema,
  adminCommentBulkSchema,
} from '../validators/admin.validator.js';
import { authRateLimiter } from '../middlewares/rateLimit.middleware.js';

const router = Router();

router.post('/auth/login', authRateLimiter, validate(adminLoginSchema), adminAuthController.login);

router.use(authenticate, requireAdminPanelAccess);

router.post('/auth/logout', adminAuthController.logout);
router.get('/auth/me', adminAuthController.me);

router.get('/dashboard/stats', requireDashboardAccess, adminDashboardController.getStats);
router.get(
  '/dashboard/charts/registrations',
  requireDashboardAccess,
  validate(adminChartQuerySchema),
  adminDashboardController.getRegistrationChart
);
router.get('/dashboard/charts/users-by-role', requireDashboardAccess, adminDashboardController.getUsersByRoleChart);
router.get(
  '/dashboard/charts/users-by-status',
  requireDashboardAccess,
  adminDashboardController.getUsersByStatusChart
);
router.get(
  '/dashboard/charts/activity',
  requireDashboardAccess,
  validate(adminChartQuerySchema),
  adminDashboardController.getActivityChart
);
router.get(
  '/dashboard/recent-registrations',
  requireDashboardAccess,
  validate(adminRecentQuerySchema),
  adminDashboardController.getRecentRegistrations
);

router.get('/users', requireUserRead, validate(adminUserListSchema), adminUsersController.list);
router.post('/users/bulk', requireUserWrite, validate(adminBulkUsersSchema), adminUsersController.bulk);
router.get('/users/:id', requireUserRead, validate(adminUserIdSchema), adminUsersController.getById);
router.patch('/users/:id', requireUserWrite, validate(adminUpdateUserSchema), adminUsersController.update);
router.delete('/users/:id', requireUserDelete, validate(adminUserIdSchema), adminUsersController.remove);

router.get('/blogs/stats', requireBlogRead, adminBlogsController.stats);
router.get('/blogs', requireBlogRead, validate(adminBlogListSchema), adminBlogsController.list);
router.post('/blogs/bulk', requireBlogWrite, validate(adminBlogBulkSchema), adminBlogsController.bulk);
router.get('/blogs/:id', requireBlogRead, validate(adminBlogIdSchema), adminBlogsController.getById);
router.patch('/blogs/:id', requireBlogWrite, validate(adminBlogUpdateSchema), adminBlogsController.update);
router.delete('/blogs/:id', requireBlogDelete, validate(adminBlogIdSchema), adminBlogsController.remove);
router.post('/blogs/:id/publish', requireBlogWrite, validate(adminBlogIdSchema), adminBlogsController.publish);
router.post('/blogs/:id/unpublish', requireBlogWrite, validate(adminBlogIdSchema), adminBlogsController.unpublish);
router.get(
  '/blogs/:id/comments',
  requireCommentModerate,
  validate(adminBlogIdSchema),
  adminBlogsController.listComments
);

router.get('/comments', requireCommentModerate, validate(adminCommentListSchema), adminBlogsController.listAllComments);
router.post(
  '/comments/bulk',
  requireCommentModerate,
  validate(adminCommentBulkSchema),
  adminBlogsController.bulkComments
);
router.patch(
  '/comments/:commentId',
  requireCommentModerate,
  validate(adminCommentStatusSchema),
  adminBlogsController.setCommentStatus
);
router.delete(
  '/comments/:commentId',
  requireCommentModerate,
  validate(adminCommentIdSchema),
  adminBlogsController.removeComment
);

export default router;
