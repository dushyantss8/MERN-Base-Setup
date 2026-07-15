/**
 * Idempotent migration for Blog collection indexes.
 */
import { connectDatabase, disconnectDatabase } from '../connection.js';
import Blog from '../../models/blog.model.js';
import logger from '../../utils/logger.js';

const main = async () => {
  try {
    await connectDatabase();
    await Blog.syncIndexes();
    logger.info('Indexes synchronized for Blog');
    console.log('\n✅ Blog migration completed — indexes synchronized\n');
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    logger.error('Blog migration failed', { message: error.message, stack: error.stack });
    console.error('❌ Blog migration failed:', error.message);
    process.exit(1);
  }
};

main();
