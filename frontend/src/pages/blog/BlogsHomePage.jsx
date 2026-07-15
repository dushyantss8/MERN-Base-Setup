import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import blogApi from '@/api/blog.api';
import { Button } from '@/components/ui';
import { ROUTES } from '@/constants';
import notify from '@/helpers/notify';
import { resolveAssetUrl } from '@/utils/resolveAssetUrl';

const SORTS = [
  { value: 'latest', label: 'Latest' },
  { value: 'popular', label: 'Most popular' },
  { value: 'oldest', label: 'Oldest' },
];

const formatDate = (value) => {
  if (!value) return '';
  try {
    return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
  } catch {
    return '';
  }
};

const BlogCard = ({ blog, large = false }) => (
  <article className={`blogs-card${large ? ' blogs-card--large' : ''}`}>
    <Link to={`/blogs/${blog.slug}`} className="blogs-card__media">
      {blog.featuredImage ? (
        <img src={resolveAssetUrl(blog.featuredImage)} alt="" />
      ) : (
        <div className="blogs-card__placeholder" />
      )}
    </Link>
    <div className="blogs-card__body">
      <div className="blogs-card__meta">
        {(blog.categories || []).slice(0, 2).map((c) => (
          <Link key={c} to={`/blogs?category=${encodeURIComponent(c)}`} className="blogs-chip">
            {c}
          </Link>
        ))}
        <span>{formatDate(blog.publishedAt)}</span>
        <span>{blog.readingTimeMinutes} min</span>
      </div>
      <h3 className="blogs-card__title">
        <Link to={`/blogs/${blog.slug}`}>{blog.title}</Link>
      </h3>
      {blog.excerpt && <p className="blogs-card__excerpt">{blog.excerpt}</p>}
      <div className="blogs-card__author">
        <span>{blog.author?.name || 'Author'}</span>
        {blog.viewCount > 0 && <span>· {blog.viewCount} views</span>}
      </div>
    </div>
  </article>
);

const BlogsHomePage = () => {
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ categories: [], tags: [], featured: [], trending: [], recent: [] });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');

  const search = params.get('search') || '';
  const category = params.get('category') || '';
  const tag = params.get('tag') || '';
  const sort = params.get('sort') || 'latest';
  const page = Number(params.get('page') || 1);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (!value) next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [listRes, metaRes] = await Promise.all([
        blogApi.list({
          page,
          limit: 9,
          search: search || undefined,
          category: category || undefined,
          tag: tag || undefined,
          sort: sort === 'latest' ? undefined : sort,
        }),
        blogApi.meta(),
      ]);
      setItems(listRes.data.data.items);
      setPagination(listRes.data.data.pagination);
      setMeta(metaRes.data.data);
    } catch (error) {
      notify.error(error, 'Failed to load blogs');
    } finally {
      setLoading(false);
    }
  }, [page, search, category, tag, sort]);

  useEffect(() => {
    load();
  }, [load]);

  const featured = meta.featured?.[0];

  return (
    <div className="blogs-home">
      <section className="blogs-hero section">
        <div className="container">
          <p className="blogs-kicker">Insights</p>
          <h1 className="display-5 fw-bold mb-3">Stories from the builders</h1>
          <p className="lead mb-4" style={{ color: 'var(--color-text-muted)', maxWidth: 560 }}>
            Product notes, architecture deep-dives, and shipping lessons — written by the community.
          </p>
          <form
            className="blogs-search"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              updateParam('search', String(fd.get('q') || '').trim());
            }}
          >
            <Search size={18} />
            <input name="q" defaultValue={search} placeholder="Search articles…" aria-label="Search blogs" />
            <Button type="submit" variant="brand" size="sm">Search</Button>
          </form>
        </div>
      </section>

      {featured && !search && !category && !tag && (
        <section className="section pt-0">
          <div className="container">
            <div className="d-flex justify-content-between align-items-end mb-3">
              <h2 className="h4 mb-0">Featured</h2>
            </div>
            <BlogCard blog={featured} large />
          </div>
        </section>
      )}

      <section className="section pt-0">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-8">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h2 className="h4 mb-0">
                  {search || category || tag ? 'Results' : 'Latest articles'}
                </h2>
                <div className="d-flex flex-wrap gap-2">
                  {SORTS.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      className={`btn btn-sm ${sort === s.value ? 'btn-brand' : 'btn-ghost'}`}
                      onClick={() => updateParam('sort', s.value === 'latest' ? '' : s.value)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {(category || tag || search) && (
                <div className="mb-3 d-flex flex-wrap gap-2 align-items-center">
                  {category && (
                    <button type="button" className="blogs-chip is-active" onClick={() => updateParam('category', '')}>
                      Category: {category} ×
                    </button>
                  )}
                  {tag && (
                    <button type="button" className="blogs-chip is-active" onClick={() => updateParam('tag', '')}>
                      Tag: {tag} ×
                    </button>
                  )}
                  {search && (
                    <button type="button" className="blogs-chip is-active" onClick={() => updateParam('search', '')}>
                      “{search}” ×
                    </button>
                  )}
                </div>
              )}

              {loading ? (
                <p style={{ color: 'var(--color-text-muted)' }}>Loading articles…</p>
              ) : items.length === 0 ? (
                <div className="app-panel text-center py-5">
                  <h3 className="h5">No published articles yet</h3>
                  <p className="mb-0" style={{ color: 'var(--color-text-muted)' }}>
                    Check back soon — or{' '}
                    <Link to={ROUTES.REGISTER}>create an account</Link> to start writing.
                  </p>
                </div>
              ) : (
                <div className="blogs-grid">
                  {items.map((blog) => (
                    <BlogCard key={blog.id} blog={blog} />
                  ))}
                </div>
              )}

              {pagination.totalPages > 1 && (
                <div className="d-flex justify-content-center gap-2 mt-4">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => updateParam('page', String(page - 1))}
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
                    disabled={page >= pagination.totalPages}
                    onClick={() => updateParam('page', String(page + 1))}
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>

            <aside className="col-lg-4">
              <div className="blogs-sidebar">
                <div className="app-panel mb-3">
                  <h3 className="h6">Popular categories</h3>
                  <div className="d-flex flex-wrap gap-2">
                    {(meta.categories || []).slice(0, 12).map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`blogs-chip${category === c ? ' is-active' : ''}`}
                        onClick={() => updateParam('category', c)}
                      >
                        {c}
                      </button>
                    ))}
                    {!meta.categories?.length && (
                      <p className="small mb-0" style={{ color: 'var(--color-text-muted)' }}>No categories yet</p>
                    )}
                  </div>
                </div>

                <div className="app-panel mb-3">
                  <h3 className="h6">Browse tags</h3>
                  <div className="d-flex flex-wrap gap-2">
                    {(meta.tags || []).slice(0, 16).map((t) => (
                      <button
                        key={t}
                        type="button"
                        className={`blogs-chip${tag === t ? ' is-active' : ''}`}
                        onClick={() => updateParam('tag', t)}
                      >
                        #{t}
                      </button>
                    ))}
                    {!meta.tags?.length && (
                      <p className="small mb-0" style={{ color: 'var(--color-text-muted)' }}>No tags yet</p>
                    )}
                  </div>
                </div>

                <div className="app-panel mb-3">
                  <h3 className="h6">Trending</h3>
                  <ul className="list-unstyled mb-0">
                    {(meta.trending || []).map((b) => (
                      <li key={b.id} className="mb-2">
                        <Link to={`/blogs/${b.slug}`} className="fw-semibold text-decoration-none" style={{ color: 'var(--color-text)' }}>
                          {b.title}
                        </Link>
                        <div className="small" style={{ color: 'var(--color-text-muted)' }}>{b.viewCount} views</div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="app-panel">
                  <h3 className="h6">Newsletter</h3>
                  <p className="small" style={{ color: 'var(--color-text-muted)' }}>
                    Occasional shipping notes — no spam.
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      notify.success('Thanks — you are on the list.');
                      setEmail('');
                    }}
                  >
                    <input
                      type="email"
                      required
                      className="form-control form-control-brand mb-2"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    <Button type="submit" variant="brand" className="w-100" size="sm">
                      Subscribe
                    </Button>
                  </form>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BlogsHomePage;
