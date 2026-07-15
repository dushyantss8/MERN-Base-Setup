import mongoose from 'mongoose';

const BLOG_STATUSES = ['draft', 'published', 'archived'];

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    excerpt: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    content: {
      type: String,
      default: '',
    },
    featuredImage: {
      type: String,
      default: null,
    },
    contentImages: {
      type: [String],
      default: [],
    },
    categories: {
      type: [String],
      default: [],
      index: true,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    seoTitle: {
      type: String,
      trim: true,
      maxlength: 70,
      default: '',
    },
    metaDescription: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    canonicalUrl: {
      type: String,
      trim: true,
      default: '',
    },
    readingTimeMinutes: {
      type: Number,
      default: 1,
      min: 1,
    },
    status: {
      type: String,
      enum: BLOG_STATUSES,
      default: 'draft',
      index: true,
    },
    publishedAt: {
      type: Date,
      default: null,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    viewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

blogSchema.index({ title: 'text', excerpt: 'text', content: 'text', tags: 'text' });
blogSchema.index({ status: 1, publishedAt: -1 });
blogSchema.index({ author: 1, status: 1, updatedAt: -1 });

blogSchema.virtual('id').get(function idVirtual() {
  return this._id.toHexString();
});

blogSchema.methods.toPublicObject = function toPublicObject() {
  const author = this.author && typeof this.author === 'object' ? this.author : null;
  return {
    id: this.id,
    title: this.title,
    slug: this.slug,
    excerpt: this.excerpt,
    content: this.content,
    featuredImage: this.featuredImage,
    contentImages: this.contentImages,
    categories: this.categories,
    tags: this.tags,
    seoTitle: this.seoTitle || this.title,
    metaDescription: this.metaDescription || this.excerpt,
    canonicalUrl: this.canonicalUrl || null,
    readingTimeMinutes: this.readingTimeMinutes,
    status: this.status,
    publishedAt: this.publishedAt,
    isFeatured: this.isFeatured,
    viewCount: this.viewCount,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
    author: author
      ? {
          id: author.id || author._id?.toString(),
          name: author.name,
          avatar: author.avatar,
        }
      : this.author,
  };
};

const Blog = mongoose.model('Blog', blogSchema);

export { BLOG_STATUSES };
export default Blog;
