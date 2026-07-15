import Blog from '../models/blog.model.js';

class BlogRepository {
  async create(data) {
    return Blog.create(data);
  }

  async findById(id) {
    return Blog.findById(id).populate('author', 'name avatar email');
  }

  async findBySlug(slug) {
    return Blog.findOne({ slug }).populate('author', 'name avatar email');
  }

  async findOne(filter) {
    return Blog.findOne(filter).populate('author', 'name avatar email');
  }

  async updateById(id, data) {
    return Blog.findByIdAndUpdate(id, data, { new: true, runValidators: true }).populate(
      'author',
      'name avatar email'
    );
  }

  async deleteById(id) {
    return Blog.findByIdAndDelete(id);
  }

  async save(blog) {
    return blog.save();
  }

  async findMany(filter = {}, { skip = 0, limit = 10, sort = '-publishedAt' } = {}) {
    const [items, total] = await Promise.all([
      Blog.find(filter).populate('author', 'name avatar').sort(sort).skip(skip).limit(limit),
      Blog.countDocuments(filter),
    ]);
    return { items, total };
  }

  async distinct(field, filter = {}) {
    return Blog.distinct(field, filter);
  }

  async incrementViews(id) {
    return Blog.findByIdAndUpdate(id, { $inc: { viewCount: 1 } }, { new: true });
  }
}

export default new BlogRepository();
