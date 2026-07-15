import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Archive, Eye, FilePenLine, Plus, Trash2 } from 'lucide-react';
import blogApi from '@/api/blog.api';
import { Breadcrumb, Button } from '@/components/ui';
import { ROUTES } from '@/constants';
import notify from '@/helpers/notify';
import { resolveAssetUrl } from '@/utils/resolveAssetUrl';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'archived', label: 'Archived' },
];

const BlogsPage = () => {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  const load = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await blogApi.listMine({
        page,
        limit: 10,
        status: status || undefined,
        search: search || undefined,
      });
      setItems(data.data.items);
      setPagination(data.data.pagination);
    } catch (error) {
      notify.error(error, 'Failed to load blogs');
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  useEffect(() => {
    load(1);
  }, [load]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this blog permanently?')) return;
    try {
      await blogApi.remove(id);
      notify.success('Blog deleted');
      load(pagination.page);
    } catch (error) {
      notify.error(error);
    }
  };

  const handleArchive = async (id) => {
    try {
      await blogApi.archive(id);
      notify.success('Archived');
      load(pagination.page);
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <div>
      <div className="app-page__header d-flex flex-wrap justify-content-between gap-3">
        <div>
          <Breadcrumb items={[{ label: 'App', to: ROUTES.DASHBOARD }, { label: 'Blogs' }]} />
          <h2 className="app-page__title h3">Your blogs</h2>
          <p className="app-page__desc">Create drafts, publish stories, and manage everything in one place.</p>
        </div>
        <Button as={Link} to={ROUTES.APP_BLOG_NEW} variant="brand" className="d-inline-flex align-items-center gap-2">
          <Plus size={16} /> New article
        </Button>
      </div>

      <div className="app-panel mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-md-5">
            <label className="form-label fw-semibold" htmlFor="blog-search">Search</label>
            <input
              id="blog-search"
              className="form-control form-control-brand"
              placeholder="Search title or content"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label fw-semibold">Status</label>
            <div className="d-flex flex-wrap gap-2">
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f.value || 'all'}
                  type="button"
                  className={`btn btn-sm ${status === f.value ? 'btn-brand' : 'btn-ghost'}`}
                  onClick={() => setStatus(f.value)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <div className="col-md-3 text-md-end">
            <Button type="button" variant="ghost" onClick={() => load(1)}>Refresh</Button>
          </div>
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--color-text-muted)' }}>Loading…</p>
      ) : items.length === 0 ? (
        <div className="app-panel text-center py-5">
          <p className="mb-3" style={{ color: 'var(--color-text-muted)' }}>No blogs yet. Write your first story.</p>
          <Button as={Link} to={ROUTES.APP_BLOG_NEW} variant="brand">Create article</Button>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {items.map((blog) => (
            <div key={blog.id} className="app-panel">
              <div className="row g-3 align-items-center">
                <div className="col-md-2">
                  {blog.featuredImage ? (
                    <img
                      src={resolveAssetUrl(blog.featuredImage)}
                      alt=""
                      className="img-fluid rounded-3"
                      style={{ aspectRatio: '16/10', objectFit: 'cover', width: '100%' }}
                    />
                  ) : (
                    <div
                      className="rounded-3 d-flex align-items-center justify-content-center"
                      style={{
                        aspectRatio: '16/10',
                        background: 'var(--color-primary-soft)',
                        color: 'var(--color-primary)',
                      }}
                    >
                      <FilePenLine size={22} />
                    </div>
                  )}
                </div>
                <div className="col-md-6">
                  <div className="d-flex gap-2 align-items-center mb-1">
                    <span className="badge rounded-pill text-capitalize" style={{ background: 'var(--color-primary-soft)', color: 'var(--color-primary)' }}>
                      {blog.status}
                    </span>
                    {blog.isFeatured && <span className="badge text-bg-warning">Featured</span>}
                  </div>
                  <h3 className="h5 mb-1">{blog.title}</h3>
                  <p className="small mb-0" style={{ color: 'var(--color-text-muted)' }}>
                    /{blog.slug} · {blog.readingTimeMinutes} min · {blog.viewCount || 0} views
                  </p>
                </div>
                <div className="col-md-4">
                  <div className="d-flex flex-wrap gap-2 justify-content-md-end">
                    <Button as={Link} to={`/app/blogs/${blog.id}/edit`} variant="ghost" size="sm">
                      Edit
                    </Button>
                    {blog.status === 'published' && (
                      <Button as={Link} to={`/blogs/${blog.slug}`} variant="ghost" size="sm" className="d-inline-flex align-items-center gap-1">
                        <Eye size={14} /> View
                      </Button>
                    )}
                    {blog.status !== 'archived' && (
                      <Button type="button" variant="ghost" size="sm" onClick={() => handleArchive(blog.id)}>
                        <Archive size={14} />
                      </Button>
                    )}
                    <Button type="button" variant="ghost" size="sm" onClick={() => handleDelete(blog.id)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="d-flex justify-content-center gap-2 mt-4">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={pagination.page <= 1}
            onClick={() => load(pagination.page - 1)}
          >
            Previous
          </Button>
          <span className="align-self-center small" style={{ color: 'var(--color-text-muted)' }}>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => load(pagination.page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default BlogsPage;
