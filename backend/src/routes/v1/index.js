import { Router } from 'express';
import authRoutes from '../auth.routes.js';
import healthRoutes from '../health.routes.js';
import adminRoutes from '../admin.routes.js';
import blogRoutes from '../blog.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/health', healthRoutes);
router.use('/admin', adminRoutes);
router.use('/blogs', blogRoutes);

export default router;
