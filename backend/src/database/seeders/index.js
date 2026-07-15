import seedPermissions from './permission.seeder.js';
import seedRoles from './role.seeder.js';
import seedSuperAdmin from './superAdmin.seeder.js';
import logger from '../../utils/logger.js';

/**
 * Runs all idempotent database seeders in dependency order.
 */
const runSeeders = async () => {
  logger.info('Starting database seeders…');

  const permissions = await seedPermissions();
  const roles = await seedRoles();
  const superAdmin = await seedSuperAdmin();

  const summary = { permissions, roles, superAdmin };
  logger.info('Database seeders completed', summary);
  return summary;
};

export default runSeeders;
export { seedPermissions, seedRoles, seedSuperAdmin };
