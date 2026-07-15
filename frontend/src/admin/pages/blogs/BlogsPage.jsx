import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { adminBlogsApi } from '@/admin/api';
import DataTable from '@/admin/components/DataTable';
import StatusBadge from '@/admin/components/StatusBadge';
import ConfirmDialog from '@/admin/components/ConfirmDialog';
import { ADMIN_ROUTES } from '@/admin/constants';
import notify from '@/helpers/notify';

const BlogsPage = () => {
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [tick, setTick] = useState(0);
  const [stats, setStats] = useState(null);

  const refresh = useCallback(() => setTick((value) => value + 1), []);

  useEffect(() => {
    adminBlogsApi
      .stats()
      .then(({ data }) => setStats(data.data))
      .catch(() => setStats(null));
  }, [tick]);

  const fetchData = useCallback(
    async (params) => {
      const { data } = await adminBlogsApi.list(params);
      return data.data;
    },
    [tick]
  );

  const runBulk = async (ids, action) => {
    setBusy(true);
    try {
      const { data } = await adminBlogsApi.bulk({ ids, action });
      notify.success(`Bulk ${action} completed (${data.data.affected} affected)`);
      refresh();
    } catch (error) {
      notify.error(error, 'Bulk action failed');
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const runDelete = async (id) => {
    setBusy(true);
    try {
      await adminBlogsApi.remove(id);
      notify.success('Blog deleted');
      refresh();
    } catch (error) {
      notify.error(error, 'Delete failed');
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const togglePublish = async (blog) => {
    setBusy(true);
    try {
      if (blog.status === 'published') {
        await adminBlogsApi.unpublish(blog.id);
        notify.success('Blog unpublished');
      } else {
        await adminBlogsApi.publish(blog.id);
        notify.success('Blog published');
      }
      refresh();
    } catch (error) {
      notify.error(error, 'Update failed');
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Title',
      sortable: true,
      render: (row) => (
        <div>
          <Link to={`/admin/blogs/${row.id}`} className="fw-semibold text-decoration-none">
            {row.title}
          </Link>
          <div className="small text-muted">/{row.slug}</div>
        </div>
      ),
    },
    {
      key: 'author',
      label: 'Author',
      render: (row) => <span className="small">{row.author?.name || '—'}</span>,
    },
    {
      key: 'categories',
      label: 'Category',
      render: (row) => (
        <span className="small text-muted">{(row.categories || []).slice(0, 2).join(', ') || '—'}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <div className="d-flex flex-column gap-1">
          <StatusBadge label={row.status} />
          {row.isFeatured && <StatusBadge label="featured" />}
        </div>
      ),
    },
    {
      key: 'comments',
      label: 'Comments',
      render: (row) => (
        <div className="small">
          <div>{row.commentCount || 0} total</div>
          {(row.pendingCommentCount || 0) > 0 && (
            <div className="text-warning fw-semibold">{row.pendingCommentCount} pending</div>
          )}
        </div>
      ),
    },
    {
      key: 'publishedAt',
      label: 'Published',
      sortable: true,
      render: (row) => (
        <span className="small text-muted">
          {row.publishedAt ? format(new Date(row.publishedAt), 'MMM d, yyyy') : '—'}
        </span>
      ),
    },
    {
      key: 'updatedAt',
      label: 'Updated',
      sortable: true,
      render: (row) => (
        <span className="small text-muted">
          {row.updatedAt ? format(new Date(row.updatedAt), 'MMM d, yyyy') : '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      width: 220,
      render: (row) => (
        <div className="d-flex flex-wrap gap-1">
          <Link to={`/admin/blogs/${row.id}`} className="btn btn-sm btn-outline-primary">
            Open
          </Link>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={() => setConfirm({ type: 'publish', blog: row })}
          >
            {row.status === 'published' ? 'Unpublish' : 'Publish'}
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => setConfirm({ type: 'delete', blog: row })}
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Blogs</h1>
          <p>Manage all posts, publishing, and comment moderation queues.</p>
        </div>
      </div>

      {stats && (
        <div className="row g-3 mb-4">
          {[
            { label: 'Total posts', value: stats.total },
            { label: 'Published', value: stats.published },
            { label: 'Drafts', value: stats.draft },
            { label: 'Pending comments', value: stats.pendingComments },
          ].map((card) => (
            <div key={card.label} className="col-6 col-xl-3">
              <div className="admin-card p-3 h-100">
                <div className="small text-muted">{card.label}</div>
                <div className="fs-4 fw-semibold">{card.value}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <DataTable
        columns={columns}
        fetchData={fetchData}
        searchPlaceholder="Search title or slug…"
        filters={[
          {
            key: 'status',
            label: 'All statuses',
            options: [
              { value: 'published', label: 'Published' },
              { value: 'draft', label: 'Draft' },
              { value: 'archived', label: 'Archived' },
            ],
          },
          {
            key: 'featured',
            label: 'Featured',
            options: [
              { value: 'true', label: 'Featured only' },
              { value: 'false', label: 'Not featured' },
            ],
          },
        ]}
        bulkActions={[
          {
            key: 'publish',
            label: 'Publish',
            variant: 'btn-outline-primary',
            onClick: (ids) => setConfirm({ type: 'bulk', action: 'publish', ids }),
          },
          {
            key: 'unpublish',
            label: 'Unpublish',
            variant: 'btn-outline-secondary',
            onClick: (ids) => setConfirm({ type: 'bulk', action: 'unpublish', ids }),
          },
          {
            key: 'feature',
            label: 'Feature',
            variant: 'btn-outline-secondary',
            onClick: (ids) => setConfirm({ type: 'bulk', action: 'feature', ids }),
          },
          {
            key: 'delete',
            label: 'Delete',
            variant: 'btn-outline-danger',
            onClick: (ids) => setConfirm({ type: 'bulk', action: 'delete', ids }),
          },
        ]}
      />

      <ConfirmDialog
        open={Boolean(confirm)}
        loading={busy}
        title={
          confirm?.type === 'delete'
            ? 'Delete blog'
            : confirm?.type === 'bulk'
              ? `Bulk ${confirm.action}`
              : 'Update publish status'
        }
        message={
          confirm?.type === 'delete'
            ? `Delete “${confirm.blog?.title}”? This also removes its comments.`
            : confirm?.type === 'bulk'
              ? `Apply “${confirm.action}” to ${confirm.ids?.length} selected blogs?`
              : confirm?.blog
                ? `${confirm.blog.status === 'published' ? 'Unpublish' : 'Publish'} “${confirm.blog.title}”?`
                : ''
        }
        confirmLabel={confirm?.type === 'delete' || confirm?.action === 'delete' ? 'Delete' : 'Confirm'}
        variant={confirm?.type === 'delete' || confirm?.action === 'delete' ? 'danger' : 'primary'}
        onClose={() => !busy && setConfirm(null)}
        onConfirm={() => {
          if (!confirm) return;
          if (confirm.type === 'delete') runDelete(confirm.blog.id);
          else if (confirm.type === 'bulk') runBulk(confirm.ids, confirm.action);
          else if (confirm.type === 'publish') togglePublish(confirm.blog);
        }}
      />
    </div>
  );
};

export default BlogsPage;
