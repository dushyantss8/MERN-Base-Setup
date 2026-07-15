import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import { adminBlogsApi, adminCommentsApi } from '@/admin/api';
import StatusBadge from '@/admin/components/StatusBadge';
import ConfirmDialog from '@/admin/components/ConfirmDialog';
import { ADMIN_ROUTES } from '@/admin/constants';
import notify from '@/helpers/notify';
import { resolveAssetUrl } from '@/utils/resolveAssetUrl';

const BlogDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState([]);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await adminBlogsApi.getById(id);
      setData(res.data);
      setSelected([]);
    } catch (error) {
      notify.error(error, 'Failed to load blog');
      navigate(ADMIN_ROUTES.BLOGS);
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    load();
  }, [load]);

  const comments = (data?.comments || []).filter((c) => !statusFilter || c.status === statusFilter);

  const toggleSelect = (commentId) => {
    setSelected((prev) =>
      prev.includes(commentId) ? prev.filter((id) => id !== commentId) : [...prev, commentId]
    );
  };

  const setStatus = async (commentId, nextStatus) => {
    setBusy(true);
    try {
      await adminCommentsApi.updateStatus(commentId, nextStatus);
      notify.success(`Comment ${nextStatus}`);
      await load();
    } catch (error) {
      notify.error(error);
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const removeComment = async (commentId) => {
    setBusy(true);
    try {
      await adminCommentsApi.remove(commentId);
      notify.success('Comment deleted');
      await load();
    } catch (error) {
      notify.error(error);
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const runBulk = async (action) => {
    if (!selected.length) return;
    setBusy(true);
    try {
      const { data: res } = await adminCommentsApi.bulk({ ids: selected, action });
      notify.success(`Bulk ${action} (${res.data.affected})`);
      await load();
    } catch (error) {
      notify.error(error);
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const updateBlog = async (payload, successMsg) => {
    setBusy(true);
    try {
      await adminBlogsApi.update(id, payload);
      notify.success(successMsg);
      await load();
    } catch (error) {
      notify.error(error);
    } finally {
      setBusy(false);
    }
  };

  if (loading || !data) {
    return <p className="text-muted">Loading blog…</p>;
  }

  const { blog, commentStats } = data;

  return (
    <div>
      <div className="admin-page-header d-flex flex-wrap justify-content-between gap-3">
        <div>
          <Link to={ADMIN_ROUTES.BLOGS} className="small text-decoration-none">
            ← Back to blogs
          </Link>
          <h1 className="mt-2">{blog.title}</h1>
          <p className="mb-0">
            /{blog.slug} · by {blog.author?.name || 'Unknown'} · <StatusBadge label={blog.status} />
            {blog.isFeatured ? ' · Featured' : ''}
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2 align-items-start">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            disabled={busy}
            onClick={() =>
              updateBlog(
                { isFeatured: !blog.isFeatured },
                blog.isFeatured ? 'Removed featured flag' : 'Marked as featured'
              )
            }
          >
            {blog.isFeatured ? 'Unfeature' : 'Feature'}
          </button>
          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                if (blog.status === 'published') await adminBlogsApi.unpublish(id);
                else await adminBlogsApi.publish(id);
                notify.success(blog.status === 'published' ? 'Unpublished' : 'Published');
                await load();
              } catch (error) {
                notify.error(error);
              } finally {
                setBusy(false);
              }
            }}
          >
            {blog.status === 'published' ? 'Unpublish' : 'Publish'}
          </button>
          <a href={`/blogs/${blog.slug}`} target="_blank" rel="noreferrer" className="btn btn-outline-secondary btn-sm">
            View public
          </a>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-8">
          <div className="admin-card p-3">
            <h2 className="h6">Excerpt</h2>
            <p className="mb-3 text-muted">{blog.excerpt || 'No excerpt'}</p>
            <h2 className="h6">Meta</h2>
            <ul className="small text-muted mb-0">
              <li>Categories: {(blog.categories || []).join(', ') || '—'}</li>
              <li>Tags: {(blog.tags || []).join(', ') || '—'}</li>
              <li>Views: {blog.viewCount || 0}</li>
              <li>Reading time: {blog.readingTimeMinutes} min</li>
              <li>
                Published:{' '}
                {blog.publishedAt ? format(new Date(blog.publishedAt), 'MMM d, yyyy HH:mm') : '—'}
              </li>
              <li>Updated: {blog.updatedAt ? format(new Date(blog.updatedAt), 'MMM d, yyyy HH:mm') : '—'}</li>
            </ul>
          </div>
        </div>
        <div className="col-md-4">
          <div className="admin-card p-3 h-100">
            <h2 className="h6">Comment stats</h2>
            <div className="d-flex flex-column gap-2 small">
              <div className="d-flex justify-content-between">
                <span>Total</span>
                <strong>{commentStats.total}</strong>
              </div>
              <div className="d-flex justify-content-between text-warning">
                <span>Pending</span>
                <strong>{commentStats.pending}</strong>
              </div>
              <div className="d-flex justify-content-between text-success">
                <span>Approved</span>
                <strong>{commentStats.approved}</strong>
              </div>
              <div className="d-flex justify-content-between text-danger">
                <span>Rejected</span>
                <strong>{commentStats.rejected}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="admin-card p-3">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h2 className="h5 mb-0">Comments</h2>
          <div className="d-flex flex-wrap gap-2">
            <select
              className="form-select form-select-sm"
              style={{ width: 'auto' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
            <button
              type="button"
              className="btn btn-sm btn-outline-success"
              disabled={!selected.length || busy}
              onClick={() => runBulk('approve')}
            >
              Approve selected
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-warning"
              disabled={!selected.length || busy}
              onClick={() => runBulk('reject')}
            >
              Reject selected
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              disabled={!selected.length || busy}
              onClick={() => setConfirm({ type: 'bulk-delete' })}
            >
              Delete selected
            </button>
          </div>
        </div>

        {comments.length === 0 ? (
          <p className="text-muted mb-0">No comments for this filter.</p>
        ) : (
          <div className="table-responsive">
            <table className="table admin-data-table align-middle mb-0">
              <thead>
                <tr>
                  <th style={{ width: 36 }} />
                  <th>Author</th>
                  <th>Comment</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {comments.map((comment) => (
                  <tr key={comment.id}>
                    <td>
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={selected.includes(comment.id)}
                        onChange={() => toggleSelect(comment.id)}
                      />
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        {comment.avatar ? (
                          <img
                            src={resolveAssetUrl(comment.avatar)}
                            alt=""
                            width={28}
                            height={28}
                            className="rounded-circle"
                            style={{ objectFit: 'cover' }}
                          />
                        ) : (
                          <span className="admin-avatar-fallback">{(comment.name || '?').charAt(0)}</span>
                        )}
                        <div>
                          <div className="fw-semibold small">{comment.name}</div>
                          <div className="small text-muted">{comment.email || comment.authorType}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ maxWidth: 360 }}>
                      <div className="small" style={{ whiteSpace: 'pre-wrap' }}>
                        {comment.body}
                      </div>
                    </td>
                    <td>
                      <StatusBadge label={comment.status} />
                    </td>
                    <td className="small text-muted">
                      {comment.createdAt ? format(new Date(comment.createdAt), 'MMM d, yyyy HH:mm') : '—'}
                    </td>
                    <td>
                      <div className="d-flex flex-wrap gap-1">
                        {comment.status !== 'approved' && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success"
                            disabled={busy}
                            onClick={() => setStatus(comment.id, 'approved')}
                          >
                            Approve
                          </button>
                        )}
                        {comment.status !== 'rejected' && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-warning"
                            disabled={busy}
                            onClick={() => setStatus(comment.id, 'rejected')}
                          >
                            Reject
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          disabled={busy}
                          onClick={() => setConfirm({ type: 'delete', comment })}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirm)}
        loading={busy}
        title="Delete comment(s)?"
        message={
          confirm?.type === 'bulk-delete'
            ? `Permanently delete ${selected.length} comments?`
            : 'Permanently delete this comment?'
        }
        confirmLabel="Delete"
        variant="danger"
        onClose={() => !busy && setConfirm(null)}
        onConfirm={() => {
          if (confirm?.type === 'bulk-delete') runBulk('delete');
          else if (confirm?.comment) removeComment(confirm.comment.id);
        }}
      />
    </div>
  );
};

export default BlogDetailPage;
