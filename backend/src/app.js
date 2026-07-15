import 'express-async-errors';
import express from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import swaggerUi from 'swagger-ui-express';

import config from './config/index.js';
import apiRoutes from './routes/index.js';
import swaggerSpec from './swagger/index.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';
import requestId from './middlewares/requestId.middleware.js';
import responseTime from './middlewares/responseTime.middleware.js';
import requestLogger from './middlewares/requestLogger.middleware.js';
import xssSanitize from './middlewares/xss.middleware.js';
import { globalRateLimiter, speedLimiter } from './middlewares/rateLimit.middleware.js';
import { uploadRoot } from './middlewares/upload.middleware.js';
import logger from './utils/logger.js';

const app = express();

app.set('trust proxy', 1);

app.use(requestId);
app.use(responseTime);
app.use(requestLogger);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(compression());
const isLocalDevOrigin = (origin) =>
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

app.use(
  cors({
    origin(origin, callback) {
      // Non-browser clients (curl, Postman) or same-origin have no Origin header
      if (!origin) {
        return callback(null, true);
      }

      if (config.clientUrls.includes(origin)) {
        return callback(null, true);
      }

      // Vite may bump ports (5173 → 5174…) when the default is busy
      if (config.isDevelopment && isLocalDevOrigin(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
  })
);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(xssSanitize);
app.use(hpp());

if (config.isDevelopment) {
  app.use(morgan('dev'));
} else {
  app.use(
    morgan('combined', {
      stream: { write: (message) => logger.http(message.trim()) },
    })
  );
}

app.use(globalRateLimiter);
app.use(speedLimiter);

app.use('/uploads', express.static(path.resolve(uploadRoot)));

app.use(
  '/api/docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: `${config.appName} API Docs`,
    swaggerOptions: { persistAuthorization: true },
  })
);

app.get('/api/docs.json', (_req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: `${config.appName} API`,
    data: {
      version: 'v1',
      docs: '/api/docs',
      health: '/api/v1/health',
    },
  });
});

app.use('/api', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
