import { Link, useParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import blogApi from '@/api/blog.api';
import { Avatar, Button } from '@/components/ui';
import BlogProse from '@/components/blog/BlogProse';
import BlogComments from '@/components/blog/BlogComments';
import SocialShareButtons from '@/components/blog/SocialShareButtons';
import notify from '@/helpers/notify';
import { resolveAssetUrl } from '@/utils/resolveAssetUrl';

const formatDate = (value) => {
  if (!value) return '';
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(value));
  } catch {
    return '';
  }
};

const BlogDetailPage = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [adjacent, setAdjacent] = useState({ previous: null, next: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await blogApi.getBySlug(slug);
        if (!alive) return;
        setBlog(data.data.blog);
        setRelated(data.data.related || []);
        setAdjacent(data.data.adjacent || { previous: null, next: null });
      } catch (err) {
        if (!alive) return;
        setError('Article not found');
      } finally {
        if (alive) setLoading(false);
      }
    };
    load();
    return () => {
      alive = false;
    };
  }, [slug]);

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    return window.location.href;
  }, [slug]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      notify.success('Link copied');
    } catch {
      notify.error('Could not copy link');
    }
  };

  if (loading) {
    return (
      <div className="container section">
        <p style={{ color: 'var(--color-text-muted)' }}>Loading article…</p>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="container section text-center">
        <h1 className="h3">Article not found</h1>
        <Button as={Link} to="/blogs" variant="brand" className="mt-3">
          Back to blogs
        </Button>
      </div>
    );
  }

  return (
    <article className="blog-detail">
      <div className="container section pb-0" style={{ maxWidth: 820 }}>
        <div className="d-flex flex-wrap gap-2 mb-3">
          {(blog.categories || []).map((c) => (
            <Link key={c} to={`/blogs?category=${encodeURIComponent(c)}`} className="blogs-chip">
              {c}
            </Link>
          ))}
        </div>
        <h1 className="display-5 fw-bold mb-3">{blog.title}</h1>
        {blog.excerpt && (
          <p className="lead mb-4" style={{ color: 'var(--color-text-muted)' }}>
            {blog.excerpt}
          </p>
        )}
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
          <div className="d-flex align-items-center gap-3">
            <Avatar src={blog.author?.avatar} name={blog.author?.name} size="md" />
            <div>
              <p className="mb-0 fw-semibold">{blog.author?.name}</p>
              <p className="mb-0 small" style={{ color: 'var(--color-text-muted)' }}>
                {formatDate(blog.publishedAt)} · {blog.readingTimeMinutes} min read
              </p>
            </div>
          </div>
          <SocialShareButtons url={shareUrl} title={blog.title} onCopyLink={copyLink} />
        </div>
      </div>

      {blog.featuredImage && (
        <div className="container mb-4" style={{ maxWidth: 960 }}>
          <img
            src={resolveAssetUrl(blog.featuredImage)}
            alt=""
            className="blog-detail__hero"
          />
        </div>
      )}

      <div className="container section pt-0">
        <div className="row g-4 justify-content-center">
          <div className="col-lg-8">
            <BlogProse html={blog.content || ''} />

            {(blog.tags || []).length > 0 && (
              <div className="d-flex flex-wrap gap-2 mt-5 pt-4 border-top" style={{ borderColor: 'var(--color-border)' }}>
                {(blog.tags || []).map((t) => (
                  <Link key={t} to={`/blogs?tag=${encodeURIComponent(t)}`} className="blogs-chip">
                    #{t}
                  </Link>
                ))}
              </div>
            )}

            <div className="row g-3 mt-4">
              <div className="col-6">
                {adjacent.previous && (
                  <Link to={`/blogs/${adjacent.previous.slug}`} className="blog-nav-card">
                    <span className="small" style={{ color: 'var(--color-text-muted)' }}>Previous</span>
                    <strong>{adjacent.previous.title}</strong>
                  </Link>
                )}
              </div>
              <div className="col-6 text-end">
                {adjacent.next && (
                  <Link to={`/blogs/${adjacent.next.slug}`} className="blog-nav-card">
                    <span className="small" style={{ color: 'var(--color-text-muted)' }}>Next</span>
                    <strong>{adjacent.next.title}</strong>
                  </Link>
                )}
              </div>
            </div>

            <BlogComments slug={blog.slug} />
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-5 pt-4">
            <h2 className="h4 mb-3">Related articles</h2>
            <div className="row g-3">
              {related.map((item) => (
                <div key={item.id} className="col-md-4">
                  <Link to={`/blogs/${item.slug}`} className="text-decoration-none">
                    <div className="app-panel h-100">
                      <p className="small mb-1" style={{ color: 'var(--color-text-muted)' }}>
                        {item.readingTimeMinutes} min
                      </p>
                      <h3 className="h6 mb-0" style={{ color: 'var(--color-text)' }}>{item.title}</h3>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
};

export default BlogDetailPage;
