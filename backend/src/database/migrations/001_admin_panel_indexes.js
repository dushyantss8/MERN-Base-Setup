/**
 * Idempotent bootstrap migration for Admin Panel collections & indexes.
 * Safe to run multiple times.
 */
import { connectDatabase, disconnectDatabase } from '../connection.js';
import User from '../../models/user.model.js';
import Role from '../../models/role.model.js';
import Permission from '../../models/permission.model.js';
import logger from '../../utils/logger.js';

const ensureIndexes = async () => {
  await Promise.all([User.syncIndexes(), Role.syncIndexes(), Permission.syncIndexes()]);
  logger.info('Indexes synchronized for User, Role, Permission');
};

const main = async () => {
  try {
    await connectDatabase();
    await ensureIndexes();
    console.log('\n✅ Migration completed — indexes synchronized\n');
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    logger.error('Migration failed', { message: error.message, stack: error.stack });
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
};

main();
