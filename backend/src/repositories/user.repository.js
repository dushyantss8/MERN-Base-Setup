import User from '../models/user.model.js';

class UserRepository {
  async create(data) {
    return User.create(data);
  }

  async findById(id, options = {}) {
    let query = User.findById(id);
    if (options.withPassword) query = query.select('+password');
    if (options.withSecrets) {
      query = query.select(
        '+password +refreshTokens +passwordResetToken +passwordResetExpires +emailVerificationToken +emailVerificationExpires +otp +otpExpires'
      );
    }
    return query;
  }

  async findByEmail(email, options = {}) {
    let query = User.findOne({ email: email.toLowerCase() });
    if (options.withPassword) query = query.select('+password');
    if (options.withSecrets) {
      query = query.select(
        '+password +refreshTokens +passwordResetToken +passwordResetExpires +emailVerificationToken +emailVerificationExpires +otp +otpExpires'
      );
    }
    if (options.withRefreshTokens) query = query.select('+refreshTokens');
    return query;
  }

  async findOne(filter, options = {}) {
    let query = User.findOne(filter);
    if (options.withSecrets) {
      query = query.select(
        '+password +refreshTokens +passwordResetToken +passwordResetExpires +emailVerificationToken +emailVerificationExpires +otp +otpExpires'
      );
    }
    return query;
  }

  async updateById(id, data) {
    return User.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async deleteById(id) {
    return User.findByIdAndDelete(id);
  }

  async findMany(filter = {}, { skip = 0, limit = 10, sort = '-createdAt' } = {}) {
    const [items, total] = await Promise.all([
      User.find(filter).sort(sort).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);
    return { items, total };
  }

  async save(user) {
    return user.save();
  }
}

export default new UserRepository();
