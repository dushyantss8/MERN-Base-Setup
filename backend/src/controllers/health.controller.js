import { StatusCodes } from 'http-status-codes';
import ApiResponse from '../utils/ApiResponse.js';
import { getDatabaseHealth } from '../database/connection.js';
import config from '../config/index.js';

class HealthController {
  async check(_req, res) {
    const db = getDatabaseHealth();
    const healthy = db.connected;

    return ApiResponse.success(res, {
      statusCode: healthy ? StatusCodes.OK : StatusCodes.SERVICE_UNAVAILABLE,
      message: healthy ? 'Service is healthy' : 'Service is degraded',
      data: {
        status: healthy ? 'ok' : 'degraded',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        app: config.appName,
        environment: config.nodeEnv,
        database: db,
      },
    });
  }
}

export default new HealthController();
