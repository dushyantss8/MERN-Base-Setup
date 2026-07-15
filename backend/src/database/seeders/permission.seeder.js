import Permission from '../../models/permission.model.js';
import { PERMISSION_META } from '../../constants/index.js';
import logger from '../../utils/logger.js';

/**
 * Idempotent permission seeder — upserts all system permissions.
 */
const seedPermissions = async () => {
  let created = 0;
  let updated = 0;

  for (const meta of PERMISSION_META) {
    const existing = await Permission.findOne({ slug: meta.slug });
    if (existing) {
      existing.name = meta.name;
      existing.module = meta.module;
      existing.description = meta.description;
      existing.isSystem = true;
      await existing.save();
      updated += 1;
    } else {
      await Permission.create({ ...meta, isSystem: true });
      created += 1;
    }
  }

  logger.info('Permissions seeded', { created, updated, total: PERMISSION_META.length });
  return { created, updated, total: PERMISSION_META.length };
};

export default seedPermissions;
