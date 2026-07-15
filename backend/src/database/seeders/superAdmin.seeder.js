import userRepository from '../../repositories/user.repository.js';
import { ROLES, ROLE_PERMISSIONS } from '../../constants/index.js';
import config from '../../config/index.js';
import logger from '../../utils/logger.js';

/**
 * Idempotent Super Admin seeder.
 * Creates the default Super Admin if missing; never overwrites an existing password.
 */
const seedSuperAdmin = async () => {
  const email = config.superAdmin.email.toLowerCase();
  const existing = await userRepository.findByEmail(email);

  if (existing) {
    let changed = false;

    if (existing.role !== ROLES.SUPER_ADMIN) {
      existing.role = ROLES.SUPER_ADMIN;
      changed = true;
    }

    const expectedPerms = ROLE_PERMISSIONS[ROLES.SUPER_ADMIN];
    if (!existing.permissions?.length) {
      existing.permissions = expectedPerms;
      changed = true;
    }

    if (!existing.isActive) {
      existing.isActive = true;
      changed = true;
    }

    if (!existing.isEmailVerified) {
      existing.isEmailVerified = true;
      changed = true;
    }

    if (changed) {
      await userRepository.save(existing);
      logger.info('Super Admin account updated', { email });
      return { created: false, updated: true, email };
    }

    logger.info('Super Admin already exists — skipped', { email });
    return { created: false, updated: false, email };
  }

  const user = await userRepository.create({
    name: config.superAdmin.name,
    email,
    password: config.superAdmin.password,
    role: ROLES.SUPER_ADMIN,
    permissions: ROLE_PERMISSIONS[ROLES.SUPER_ADMIN],
    isEmailVerified: true,
    isActive: true,
  });

  logger.info('Super Admin account created', { email, userId: user.id });
  return { created: true, updated: false, email, userId: user.id };
};

export default seedSuperAdmin;
