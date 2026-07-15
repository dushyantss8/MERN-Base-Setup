import BlogComment from '../models/blogComment.model.js';

class BlogCommentRepository {
  async create(data) {
    return BlogComment.create(data);
  }

  async findById(id) {
    return BlogComment.findById(id).populate('author', 'name email avatar').populate('blog', 'title slug');
  }

  async updateById(id, data) {
    return BlogComment.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .populate('author', 'name email avatar')
      .populate('blog', 'title slug');
  }

  async deleteById(id) {
    return BlogComment.findByIdAndDelete(id);
  }

  async deleteMany(filter = {}) {
    return BlogComment.deleteMany(filter);
  }

  async findMany(filter = {}, { skip = 0, limit = 20, sort = '-createdAt' } = {}) {
    const [items, total] = await Promise.all([
      BlogComment.find(filter)
        .populate('author', 'name email avatar')
        .populate('blog', 'title slug')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      BlogComment.countDocuments(filter),
    ]);
    return { items, total };
  }

  async count(filter = {}) {
    return BlogComment.countDocuments(filter);
  }

  async aggregateCountsByBlog(blogIds = []) {
    if (!blogIds.length) return [];
    return BlogComment.aggregate([
      { $match: { blog: { $in: blogIds } } },
      {
        $group: {
          _id: '$blog',
          total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          approved: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } },
          rejected: { $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] } },
        },
      },
    ]);
  }
}

export default new BlogCommentRepository();
