import http from 'http';
import app from './app.js';
import config from './config/index.js';
import { connectDatabase, disconnectDatabase } from './database/connection.js';
import logger from './utils/logger.js';

const server = http.createServer(app);

const start = async () => {
  try {
    await connectDatabase();

    server.listen(config.port, () => {
      logger.info(`${config.appName} listening on port ${config.port} [${config.nodeEnv}]`);
      logger.info(`API docs: http://localhost:${config.port}/api/docs`);
    });
  } catch (error) {
    logger.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  logger.info(`${signal} received — shutting down gracefully`);

  server.close(async () => {
    try {
      await disconnectDatabase();
      logger.info('Server closed');
      process.exit(0);
    } catch (error) {
      logger.error(`Error during shutdown: ${error.message}`);
      process.exit(1);
    }
  });

  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10_000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection', { reason: String(reason) });
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', { message: error.message, stack: error.stack });
  process.exit(1);
});

start();

export default server;
