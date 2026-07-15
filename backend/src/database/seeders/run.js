import { connectDatabase, disconnectDatabase } from '../connection.js';
import runSeeders from './index.js';
import logger from '../../utils/logger.js';

/**
 * Standalone CLI entry: npm run seed
 * Creates/updates roles, permissions, and the default Super Admin account.
 */
const main = async () => {
  try {
    await connectDatabase();
    const summary = await runSeeders();

    console.log('\n✅ Seed completed successfully\n');
    console.log(JSON.stringify(summary, null, 2));
    console.log('\nDefault Super Admin credentials (if newly created):');
    console.log(`  Email:    ${process.env.SUPER_ADMIN_EMAIL || 'superadmin@example.com'}`);
    console.log(`  Password: ${process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin@123'}`);
    console.log('');

    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    logger.error('Seed failed', { message: error.message, stack: error.stack });
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

main();
