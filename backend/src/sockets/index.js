/**
 * Socket.IO stubs — initialize realtime once you add socket.io.
 * Keeps a clear extension point for notifications, chat, presence, etc.
 */
import logger from '../utils/logger.js';

export const initSockets = (_server) => {
  logger.info('Socket layer stub ready — install socket.io when needed');
};

export default { initSockets };
