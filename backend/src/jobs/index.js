/**
 * Job stubs — plug in bull/agenda/cron here for scheduled work.
 * Example: email digests, token cleanup, report generation.
 */
import logger from '../utils/logger.js';

export const registerJobs = () => {
  logger.info('Job registry ready (no jobs scheduled yet)');
};

export default { registerJobs };
