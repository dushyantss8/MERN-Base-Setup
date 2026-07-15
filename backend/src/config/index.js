import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  APP_NAME: z.string().default('MERN Starter'),
  // Comma-separated URLs supported, e.g. http://localhost:5173,http://localhost:5174
  CLIENT_URL: z.string().min(1),
  MONGODB_URI: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('15m'),
  REFRESH_TOKEN_SECRET: z.string().min(32),
  REFRESH_TOKEN_EXPIRES: z.string().default('7d'),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().optional().default(587),
  SMTP_USERNAME: z.string().optional().default(''),
  SMTP_PASSWORD: z.string().optional().default(''),
  SMTP_FROM: z.string().optional().default('noreply@example.com'),
  UPLOAD_PATH: z.string().default('uploads'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'http', 'debug']).default('info'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000),
  RATE_LIMIT_MAX: z.coerce.number().default(100),
  SLOW_DOWN_WINDOW_MS: z.coerce.number().default(900000),
  SLOW_DOWN_DELAY_AFTER: z.coerce.number().default(50),
  SUPER_ADMIN_NAME: z.string().default('Super Admin'),
  SUPER_ADMIN_EMAIL: z.string().email().default('superadmin@example.com'),
  SUPER_ADMIN_PASSWORD: z
    .string()
    .min(8)
    .default('SuperAdmin@123'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const env = parsed.data;

const clientUrls = env.CLIENT_URL.split(',')
  .map((url) => url.trim())
  .filter(Boolean);

const config = {
  port: env.PORT,
  nodeEnv: env.NODE_ENV,
  appName: env.APP_NAME,
  clientUrl: clientUrls[0],
  clientUrls,
  isProduction: env.NODE_ENV === 'production',
  isDevelopment: env.NODE_ENV === 'development',
  mongodb: {
    uri: env.MONGODB_URI,
  },
  jwt: {
    accessSecret: env.JWT_SECRET,
    accessExpiresIn: env.JWT_EXPIRES_IN,
    refreshSecret: env.REFRESH_TOKEN_SECRET,
    refreshExpiresIn: env.REFRESH_TOKEN_EXPIRES,
  },
  smtp: {
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    username: env.SMTP_USERNAME,
    password: env.SMTP_PASSWORD,
    from: env.SMTP_FROM,
  },
  upload: {
    path: env.UPLOAD_PATH,
  },
  logging: {
    level: env.LOG_LEVEL,
  },
  rateLimit: {
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX,
  },
  slowDown: {
    windowMs: env.SLOW_DOWN_WINDOW_MS,
    delayAfter: env.SLOW_DOWN_DELAY_AFTER,
  },
  superAdmin: {
    name: env.SUPER_ADMIN_NAME,
    email: env.SUPER_ADMIN_EMAIL,
    password: env.SUPER_ADMIN_PASSWORD,
  },
};

export default config;
