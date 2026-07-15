import mongoose from 'mongoose';
import userRepository from '../repositories/user.repository.js';
import User from '../models/user.model.js';
import { ROLES } from '../constants/index.js';
import {
  AuthorizationError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../utils/AppError.js';
import { canAccessAdminPanel, resolveUserPermissions } from '../utils/permissions.js';
import authService from './auth.service.js';
import logger from '../utils/logger.js';

const escapeRegex = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/, '\\$&');

class AdminService {
  async login({ email, password, userAgent }) {
    const result = await authService.login({ email, password, userAgent });

    if (!canAccessAdminPanel(result.user)) {
      logger.warn('Non-admin attempted admin login', { email, role: result.user.role });
      throw new AuthorizationError('Only Super Admin accounts can access the admin panel');
    }

    return {
      ...result,
      user: {
        ...result.user,
        permissions: resolveUserPermissions(result.user),
      },
    };
  }

  async logout(userId, refreshToken) {
    return authService.logout(userId, refreshToken);
  }

  async getProfile(userId) {
    const user = await authService.getProfile(userId);
    if (!canAccessAdminPanel(user)) {
      throw new AuthorizationError('Admin panel access denied');
    }
    return {
      ...user,
      permissions: resolveUserPermissions(user),
    };
  }

  buildUserFilter({ search, role, isActive, isEmailVerified }) {
    // Super Admin accounts are never listed in admin data tables
    const filter = {
      role: { $ne: ROLES.SUPER_ADMIN },
    };

    if (search) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ name: regex }, { email: regex }];
    }

    if (role && role !== ROLES.SUPER_ADMIN) {
      filter.role = role;
    }
    if (typeof isActive === 'boolean') filter.isActive = isActive;
    if (typeof isEmailVerified === 'boolean') filter.isEmailVerified = isEmailVerified;

    return filter;
  }

  parseSort(sortBy = 'createdAt', sortOrder = 'desc') {
    const allowed = new Set(['createdAt', 'updatedAt', 'name', 'email', 'role', 'lastLoginAt']);
    const field = allowed.has(sortBy) ? sortBy : 'createdAt';
    const direction = sortOrder === 'asc' ? '' : '-';
    return `${direction}${field}`;
  }

  async listUsers(query) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
    const skip = (page - 1) * limit;
    const filter = this.buildUserFilter(query);
    const sort = this.parseSort(query.sortBy, query.sortOrder);

    const { items, total } = await userRepository.findMany(filter, { skip, limit, sort });

    return {
      items: items.map((user) => user.toSafeObject()),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    };
  }

  async getUserById(id) {
    if (!mongoose.isValidObjectId(id)) {
      throw new ValidationError('Invalid user id');
    }

    const user = await userRepository.findById(id);
    if (!user) throw new NotFoundError('User not found');
    return user.toSafeObject();
  }

  async updateUser(id, payload, actor) {
    if (!mongoose.isValidObjectId(id)) {
      throw new ValidationError('Invalid user id');
    }

    const user = await userRepository.findById(id);
    if (!user) throw new NotFoundError('User not found');

    if (payload.email && payload.email !== user.email) {
      const existing = await userRepository.findByEmail(payload.email);
      if (existing) throw new ConflictError('Email is already registered');
      user.email = payload.email;
    }

    if (payload.name !== undefined) user.name = payload.name;
    if (payload.role !== undefined) {
      if (!Object.values(ROLES).includes(payload.role)) {
        throw new ValidationError('Invalid role');
      }
      if (user.role === ROLES.SUPER_ADMIN && payload.role !== ROLES.SUPER_ADMIN && actor.id === user.id) {
        throw new ValidationError('You cannot demote your own Super Admin account');
      }
      user.role = payload.role;
    }
    if (typeof payload.isActive === 'boolean') {
      if (actor.id === user.id && payload.isActive === false) {
        throw new ValidationError('You cannot deactivate your own account');
      }
      user.isActive = payload.isActive;
    }
    if (typeof payload.isEmailVerified === 'boolean') {
      user.isEmailVerified = payload.isEmailVerified;
    }
    if (Array.isArray(payload.permissions)) {
      user.permissions = payload.permissions;
    }

    await userRepository.save(user);
    logger.info('Admin updated user', { actorId: actor.id, userId: user.id });
    return user.toSafeObject();
  }

  async deleteUser(id, actor) {
    if (!mongoose.isValidObjectId(id)) {
      throw new ValidationError('Invalid user id');
    }
    if (actor.id === id) {
      throw new ValidationError('You cannot delete your own account');
    }

    const user = await userRepository.findById(id);
    if (!user) throw new NotFoundError('User not found');
    if (user.role === ROLES.SUPER_ADMIN) {
      throw new ValidationError('Super Admin accounts cannot be deleted from the panel');
    }

    await userRepository.deleteById(id);
    logger.info('Admin deleted user', { actorId: actor.id, userId: id });
    return { id };
  }

  async bulkUpdateUsers({ ids, action }, actor) {
    if (!Array.isArray(ids) || !ids.length) {
      throw new ValidationError('At least one user id is required');
    }

    const uniqueIds = [...new Set(ids)].filter((id) => mongoose.isValidObjectId(id));
    if (!uniqueIds.length) throw new ValidationError('No valid user ids provided');

    const filteredIds = uniqueIds.filter((id) => id !== actor.id);
    let modifiedCount = 0;

    switch (action) {
      case 'activate': {
        const result = await User.updateMany({ _id: { $in: filteredIds } }, { $set: { isActive: true } });
        modifiedCount = result.modifiedCount;
        break;
      }
      case 'deactivate': {
        const result = await User.updateMany(
          { _id: { $in: filteredIds }, role: { $ne: ROLES.SUPER_ADMIN } },
          { $set: { isActive: false } }
        );
        modifiedCount = result.modifiedCount;
        break;
      }
      case 'delete': {
        const result = await User.deleteMany({
          _id: { $in: filteredIds },
          role: { $ne: ROLES.SUPER_ADMIN },
        });
        modifiedCount = result.deletedCount;
        break;
      }
      default:
        throw new ValidationError('Invalid bulk action');
    }

    logger.info('Admin bulk user action', { actorId: actor.id, action, modifiedCount });
    return { action, requested: uniqueIds.length, affected: modifiedCount };
  }

  async getDashboardStats() {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      totalUsers,
      activeUsers,
      inactiveUsers,
      verifiedUsers,
      newUsersToday,
      newUsersLast7Days,
      newUsersLast30Days,
      superAdmins,
      admins,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: false }),
      User.countDocuments({ isEmailVerified: true }),
      User.countDocuments({ createdAt: { $gte: startOfToday } }),
      User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      User.countDocuments({ role: ROLES.SUPER_ADMIN }),
      User.countDocuments({ role: ROLES.ADMIN }),
    ]);

    return {
      totalUsers,
      activeUsers,
      inactiveUsers,
      verifiedUsers,
      newUsersToday,
      newUsersLast7Days,
      newUsersLast30Days,
      totalOrders: 0,
      revenue: 0,
      roleCounts: {
        super_admin: superAdmins,
        admin: admins,
        user: Math.max(0, totalUsers - superAdmins - admins),
      },
      system: {
        uptimeSeconds: Math.floor(process.uptime()),
        nodeEnv: process.env.NODE_ENV,
        memoryUsageMb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      },
    };
  }

  async getRegistrationChart({ days = 30 } = {}) {
    const range = Math.min(90, Math.max(7, Number(days) || 30));
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (range - 1));

    const rows = await User.aggregate([
      { $match: { createdAt: { $gte: start } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const map = new Map(rows.map((row) => [row._id, row.count]));
    const labels = [];
    const values = [];

    for (let i = 0; i < range; i += 1) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      const key = date.toISOString().slice(0, 10);
      labels.push(key);
      values.push(map.get(key) || 0);
    }

    return { labels, values, type: 'line' };
  }

  async getUsersByRoleChart() {
    const rows = await User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]);
    return {
      labels: rows.map((row) => row._id),
      values: rows.map((row) => row.count),
      type: 'doughnut',
    };
  }

  async getUsersByStatusChart() {
    const [active, inactive] = await Promise.all([
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: false }),
    ]);
    return {
      labels: ['Active', 'Inactive'],
      values: [active, inactive],
      type: 'pie',
    };
  }

  async getActivityChart({ days = 14 } = {}) {
    const range = Math.min(60, Math.max(7, Number(days) || 14));
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (range - 1));

    const [registrations, logins] = await Promise.all([
      User.aggregate([
        { $match: { createdAt: { $gte: start } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
      ]),
      User.aggregate([
        { $match: { lastLoginAt: { $gte: start } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$lastLoginAt' } },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const regMap = new Map(registrations.map((row) => [row._id, row.count]));
    const loginMap = new Map(logins.map((row) => [row._id, row.count]));
    const labels = [];
    const registrationsSeries = [];
    const loginsSeries = [];

    for (let i = 0; i < range; i += 1) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      const key = date.toISOString().slice(0, 10);
      labels.push(key);
      registrationsSeries.push(regMap.get(key) || 0);
      loginsSeries.push(loginMap.get(key) || 0);
    }

    return {
      labels,
      datasets: [
        { label: 'Registrations', values: registrationsSeries },
        { label: 'Logins', values: loginsSeries },
      ],
      type: 'bar',
    };
  }

  async getRecentRegistrations(limit = 8) {
    const { items } = await userRepository.findMany(
      { role: { $ne: ROLES.SUPER_ADMIN } },
      { skip: 0, limit: Math.min(20, limit), sort: '-createdAt' }
    );
    return items.map((user) => user.toSafeObject());
  }
}

export default new AdminService();
