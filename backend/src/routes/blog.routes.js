import { Router } from 'express';
import blogController from '../controllers/blog.controller.js';
import blogCommentController from '../controllers/blogComment.controller.js';
import validate from '../middlewares/validate.middleware.js';
import { authenticate, optionalAuth, requireEmailVerified } from '../middlewares/auth.middleware.js';
import { uploadImage } from '../middlewares/upload.middleware.js';
import { commentRateLimiter } from '../middlewares/rateLimit.middleware.js';
import {
  createBlogSchema,
  updateBlogSchema,
  blogIdParamSchema,
  blogSlugParamSchema,
  listBlogsQuerySchema,
  createCommentSchema,
  listCommentsQuerySchema,
} from '../validators/blog.validator.js';

const setBlogFolder = (req, _res, next) => {
  req.uploadFolder = 'blogs';
  next();
};

const router = Router();

router.get('/', validate(listBlogsQuerySchema), blogController.listPublic);
router.get('/meta', blogController.getMeta);
router.get('/slug/:slug', validate(blogSlugParamSchema), blogController.getBySlug);
router.get(
  '/slug/:slug/comments',
  validate(listCommentsQuerySchema),
  blogCommentController.listApprovedBySlug
);
router.post(
  '/slug/:slug/comments',
  commentRateLimiter,
  optionalAuth,
  validate(createCommentSchema),
  (req, res, next) => blogCommentController.createBySlug(req, res).catch(next)
);

router.use(authenticate, requireEmailVerified);

router.get('/me', validate(listBlogsQuerySchema), blogController.listMine);
router.post('/me', validate(createBlogSchema), blogController.create);
router.get('/me/:id', validate(blogIdParamSchema), blogController.getMine);
router.patch('/me/:id', validate(updateBlogSchema), blogController.update);
router.delete('/me/:id', validate(blogIdParamSchema), blogController.remove);
router.post('/me/:id/publish', validate(blogIdParamSchema), blogController.publish);
router.post('/me/:id/unpublish', validate(blogIdParamSchema), blogController.unpublish);
router.post('/me/:id/archive', validate(blogIdParamSchema), blogController.archive);
router.post(
  '/me/:id/featured-image',
  validate(blogIdParamSchema),
  setBlogFolder,
  uploadImage,
  blogController.uploadFeatured
);
router.post(
  '/me/:id/content-image',
  validate(blogIdParamSchema),
  setBlogFolder,
  uploadImage,
  blogController.uploadContentImage
);

export default router;
