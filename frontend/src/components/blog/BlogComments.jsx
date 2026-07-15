import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { MessageSquare } from 'lucide-react';
import blogApi from '@/api/blog.api';
import { Avatar, Button, Input } from '@/components/ui';
import { useAuth } from '@/hooks/redux';
import notify from '@/helpers/notify';
import { resolveAssetUrl } from '@/utils/resolveAssetUrl';

const BlogComments = ({ slug }) => {
  const { isAuthenticated, user } = useAuth();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    guestName: '',
    guestEmail: '',
    guestWebsite: '',
    body: '',
    websiteUrl: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await blogApi.listComments(slug, { limit: 50 });
      setItems(data.data.items || []);
      setTotal(data.data.pagination?.total || 0);
    } catch {
      setItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [slug]);

  const onSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const payload = { body: form.body.trim(), websiteUrl: form.websiteUrl };
      if (!isAuthenticated) {
        payload.guestName = form.guestName.trim();
        payload.guestEmail = form.guestEmail.trim();
        if (form.guestWebsite.trim()) payload.guestWebsite = form.guestWebsite.trim();
      }
      const { data } = await blogApi.addComment(slug, payload);
      notify.success(
        data.message ||
          'Thank you! Your comment has been submitted successfully and is awaiting moderation.'
      );
      setForm({ guestName: '', guestEmail: '', guestWebsite: '', body: '', websiteUrl: '' });
    } catch (error) {
      notify.error(error, 'Could not submit comment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="blog-comments mt-5 pt-4 border-top" style={{ borderColor: 'var(--color-border)' }}>
      <div className="d-flex align-items-center gap-2 mb-3">
        <MessageSquare size={20} style={{ color: 'var(--color-primary)' }} />
        <h2 className="h5 mb-0">Comments {total > 0 ? `(${total})` : ''}</h2>
      </div>

      <form className="app-panel mb-4 blog-comments__form" onSubmit={onSubmit}>
        <h3 className="h6 mb-3">Leave a comment</h3>
        {/* Honeypot field — hidden from users */}
        <div className="blog-comments__hp" aria-hidden="true">
          <label htmlFor="comment-website-url">Website URL</label>
          <input
            id="comment-website-url"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.websiteUrl}
            onChange={(e) => setForm((p) => ({ ...p, websiteUrl: e.target.value }))}
          />
        </div>
        {isAuthenticated ? (
          <div className="d-flex align-items-center gap-2 mb-3">
            <Avatar src={user?.avatar} name={user?.name} size="sm" />
            <div>
              <p className="mb-0 fw-semibold small">{user?.name}</p>
              <p className="mb-0 small" style={{ color: 'var(--color-text-muted)' }}>
                Commenting as your account
              </p>
            </div>
          </div>
        ) : (
          <div className="row g-2">
            <div className="col-md-6">
              <Input
                label="Full name"
                value={form.guestName}
                onChange={(e) => setForm((p) => ({ ...p, guestName: e.target.value }))}
                required
              />
            </div>
            <div className="col-md-6">
              <Input
                label="Email"
                type="email"
                value={form.guestEmail}
                onChange={(e) => setForm((p) => ({ ...p, guestEmail: e.target.value }))}
                required
              />
            </div>
            <div className="col-12">
              <Input
                label="Website (optional)"
                value={form.guestWebsite}
                onChange={(e) => setForm((p) => ({ ...p, guestWebsite: e.target.value }))}
                placeholder="https://"
              />
            </div>
          </div>
        )}

        <div className="mb-3">
          <label className="form-label fw-semibold" htmlFor="comment-body">
            Comment
          </label>
          <textarea
            id="comment-body"
            className="form-control form-control-brand"
            rows={4}
            required
            minLength={3}
            maxLength={2000}
            value={form.body}
            onChange={(e) => setForm((p) => ({ ...p, body: e.target.value }))}
            placeholder="Share your thoughts…"
          />
        </div>
        <p className="small mb-3" style={{ color: 'var(--color-text-muted)' }}>
          Comments are moderated and will appear after approval.
        </p>
        <Button type="submit" variant="brand" loading={submitting}>
          Submit comment
        </Button>
      </form>

      {loading ? (
        <p style={{ color: 'var(--color-text-muted)' }}>Loading comments…</p>
      ) : items.length === 0 ? (
        <p style={{ color: 'var(--color-text-muted)' }}>No approved comments yet. Be the first to share your thoughts.</p>
      ) : (
        <div className="d-flex flex-column gap-3">
          {items.map((comment) => (
            <article key={comment.id} className="blog-comment-card">
              <div className="d-flex gap-3">
                <Avatar src={resolveAssetUrl(comment.avatar)} name={comment.name} size="md" />
                <div className="min-w-0 flex-grow-1">
                  <div className="d-flex flex-wrap align-items-baseline gap-2 mb-1">
                    <strong>{comment.name}</strong>
                    {comment.website && (
                      <a href={comment.website} target="_blank" rel="noopener noreferrer nofollow" className="small">
                        Website
                      </a>
                    )}
                    <span className="small" style={{ color: 'var(--color-text-muted)' }}>
                      {comment.createdAt ? format(new Date(comment.createdAt), 'MMM d, yyyy · h:mm a') : ''}
                    </span>
                  </div>
                  <p className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                    {comment.body}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default BlogComments;
