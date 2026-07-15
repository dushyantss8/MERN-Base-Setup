import mongoose from 'mongoose';

const COMMENT_STATUSES = ['pending', 'approved', 'rejected'];

const blogCommentSchema = new mongoose.Schema(
  {
    blog: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Blog',
      required: true,
      index: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    guestName: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    guestEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 160,
      default: '',
    },
    guestWebsite: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
    },
    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: COMMENT_STATUSES,
      default: 'pending',
      index: true,
    },
    moderatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    moderatedAt: {
      type: Date,
      default: null,
    },
    ipAddress: {
      type: String,
      default: '',
      select: false,
    },
    userAgent: {
      type: String,
      default: '',
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

blogCommentSchema.index({ blog: 1, status: 1, createdAt: -1 });
blogCommentSchema.index({ status: 1, createdAt: -1 });

blogCommentSchema.virtual('id').get(function idVirtual() {
  return this._id.toHexString();
});

blogCommentSchema.methods.toPublicObject = function toPublicObject() {
  const user = this.author && typeof this.author === 'object' ? this.author : null;
  return {
    id: this.id,
    body: this.body,
    createdAt: this.createdAt,
    authorType: user ? 'user' : 'guest',
    name: user?.name || this.guestName,
    avatar: user?.avatar || null,
    website: this.guestWebsite || null,
  };
};

blogCommentSchema.methods.toAdminObject = function toAdminObject() {
  const user = this.author && typeof this.author === 'object' ? this.author : null;
  return {
    id: this.id,
    blog: this.blog,
    body: this.body,
    status: this.status,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
    moderatedAt: this.moderatedAt,
    authorType: user ? 'user' : 'guest',
    name: user?.name || this.guestName,
    email: user?.email || this.guestEmail,
    avatar: user?.avatar || null,
    website: this.guestWebsite || null,
    author: user
      ? { id: user.id || user._id?.toString(), name: user.name, email: user.email, avatar: user.avatar }
      : null,
  };
};

const BlogComment = mongoose.model('BlogComment', blogCommentSchema);

export { COMMENT_STATUSES };
export default BlogComment;
