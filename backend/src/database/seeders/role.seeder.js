import Role from '../../models/role.model.js';
import { ROLES, ROLE_META, ROLE_PERMISSIONS } from '../../constants/index.js';
import logger from '../../utils/logger.js';

/**
 * Idempotent role seeder — upserts system roles with current permission maps.
 */
const seedRoles = async () => {
  let created = 0;
  let updated = 0;

  for (const slug of Object.values(ROLES)) {
    const meta = ROLE_META[slug];
    const permissions = ROLE_PERMISSIONS[slug] || [];
    const existing = await Role.findOne({ slug });

    if (existing) {
      existing.name = meta.name;
      existing.description = meta.description;
      existing.permissions = permissions;
      existing.isSystem = true;
      existing.isActive = true;
      await existing.save();
      updated += 1;
    } else {
      await Role.create({
        slug,
        name: meta.name,
        description: meta.description,
        permissions,
        isSystem: true,
        isActive: true,
      });
      created += 1;
    }
  }

  logger.info('Roles seeded', { created, updated, total: Object.keys(ROLES).length });
  return { created, updated, total: Object.keys(ROLES).length };
};

export default seedRoles;
