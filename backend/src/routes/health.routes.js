import { Router } from 'express';
import healthController from '../controllers/health.controller.js';

const router = Router();

/**
 * @openapi
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Health check
 *     responses:
 *       200:
 *         description: Service health status
 */
router.get('/', healthController.check);

export default router;
