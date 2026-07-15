import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Eye, Save, Send, ArrowLeft } from 'lucide-react';
import blogApi from '@/api/blog.api';
import { Breadcrumb, Button, Input } from '@/components/ui';
import RichTextEditor from '@/components/blog/RichTextEditor';
import BlogProse from '@/components/blog/BlogProse';
import { ROUTES } from '@/constants';
import notify from '@/helpers/notify';
import { resolveAssetUrl } from '@/utils/resolveAssetUrl';

const emptyForm = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  categories: '',
  tags: '',
  seoTitle: '',
  metaDescription: '',
  canonicalUrl: '',
  status: 'draft',
  isFeatured: false,
  featuredImage: null,
};

const slugifyClient = (value = '') =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);

const BlogEditorPage = () => {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const previewMode = searchParams.get('preview') === '1';

  const [form, setForm] = useState(emptyForm);
  const [blogId, setBlogId] = useState(isNew ? null : id);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [slugManual, setSlugManual] = useState(false);
  const autosaveTimer = useRef(null);
  const formRef = useRef(form);
  formRef.current = form;

  const setField = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'title' && !slugManual && isNew) {
        next.slug = slugifyClient(value);
      }
      return next;
    });
  };

  const load = useCallback(async () => {
    if (isNew) return;
    setLoading(true);
    try {
      const { data } = await blogApi.getMine(id);
      const blog = data.data.blog;
      setBlogId(blog.id);
      setSlugManual(true);
      setForm({
        title: blog.title || '',
        slug: blog.slug || '',
        excerpt: blog.excerpt || '',
        content: blog.content || '',
        categories: (blog.categories || []).join(', '),
        tags: (blog.tags || []).join(', '),
        seoTitle: blog.seoTitle || '',
        metaDescription: blog.metaDescription || '',
        canonicalUrl: blog.canonicalUrl || '',
        status: blog.status || 'draft',
        isFeatured: Boolean(blog.isFeatured),
        featuredImage: blog.featuredImage,
      });
    } catch (error) {
      notify.error(error, 'Failed to load blog');
      navigate(ROUTES.APP_BLOGS);
    } finally {
      setLoading(false);
    }
  }, [id, isNew, navigate]);

  useEffect(() => {
    load();
  }, [load]);

  const payloadFromForm = (statusOverride) => {
    const current = formRef.current;
    return {
      title: current.title || 'Untitled',
      slug: current.slug || undefined,
      excerpt: current.excerpt,
      content: current.content,
      categories: current.categories,
      tags: current.tags,
      seoTitle: current.seoTitle,
      metaDescription: current.metaDescription,
      canonicalUrl: current.canonicalUrl || '',
      isFeatured: current.isFeatured,
      status: statusOverride || current.status,
    };
  };

  const persist = useCallback(
    async ({ silent = false, statusOverride } = {}) => {
      const payload = payloadFromForm(statusOverride);
      if (!payload.title?.trim()) {
        if (!silent) notify.error('Title is required');
        return null;
      }
      setSaving(true);
      try {
        let blog;
        if (!blogId) {
          const { data } = await blogApi.create(payload);
          blog = data.data.blog;
          setBlogId(blog.id);
          navigate(`/app/blogs/${blog.id}/edit`, { replace: true });
        } else {
          const { data } = await blogApi.update(blogId, payload);
          blog = data.data.blog;
        }
        setForm((prev) => ({
          ...prev,
          status: blog.status,
          slug: blog.slug,
          featuredImage: blog.featuredImage,
        }));
        setLastSavedAt(new Date());
        if (!silent) notify.success('Saved');
        return blog;
      } catch (error) {
        if (!silent) notify.error(error, 'Save failed');
        return null;
      } finally {
        setSaving(false);
      }
    },
    [blogId, navigate]
  );

  // Autosave every 20s when dirty content exists
  useEffect(() => {
    if (previewMode) return undefined;
    autosaveTimer.current = window.setInterval(() => {
      if (formRef.current.title?.trim()) {
        persist({ silent: true });
      }
    }, 20000);
    return () => window.clearInterval(autosaveTimer.current);
  }, [persist, previewMode]);

  const handleFeaturedUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    let idToUse = blogId;
    if (!idToUse) {
      const created = await persist({ silent: true });
      idToUse = created?.id;
    }
    if (!idToUse) return;
    try {
      const body = new FormData();
      body.append('image', file);
      const { data } = await blogApi.uploadFeatured(idToUse, body);
      setForm((prev) => ({ ...prev, featuredImage: data.data.url }));
      notify.success('Featured image updated');
    } catch (error) {
      notify.error(error, 'Image upload failed');
    }
  };

  const handleContentImage = async (file) => {
    let idToUse = blogId;
    if (!idToUse) {
      const created = await persist({ silent: true });
      idToUse = created?.id;
    }
    if (!idToUse) return null;
    const body = new FormData();
    body.append('image', file);
    const { data } = await blogApi.uploadContentImage(idToUse, body);
    return resolveAssetUrl(data.data.url);
  };

  const handlePublish = async () => {
    const blog = await persist({ statusOverride: 'published' });
    if (blog) notify.success('Published');
  };

  const handleUnpublish = async () => {
    if (!blogId) return;
    try {
      const { data } = await blogApi.unpublish(blogId);
      setForm((prev) => ({ ...prev, status: data.data.blog.status }));
      notify.success('Unpublished — saved as draft');
    } catch (error) {
      notify.error(error);
    }
  };

  const readingHint = useMemo(() => {
    const text = (form.content || '').replace(/<[^>]*>/g, ' ').trim();
    const words = text ? text.split(/\s+/).length : 0;
    return Math.max(1, Math.ceil(words / 200));
  }, [form.content]);

  if (loading) {
    return <p style={{ color: 'var(--color-text-muted)' }}>Loading editor…</p>;
  }

  if (previewMode) {
    return (
      <div className="blog-preview">
        <div className="d-flex justify-content-between align-items-center mb-4 gap-2 flex-wrap">
          <Button as={Link} to={blogId ? `/app/blogs/${blogId}/edit` : ROUTES.APP_BLOG_NEW} variant="ghost" size="sm">
            <ArrowLeft size={16} className="me-1" /> Back to editor
          </Button>
          <span className="badge rounded-pill text-bg-secondary text-capitalize">{form.status}</span>
        </div>
        {form.featuredImage && (
          <img
            src={resolveAssetUrl(form.featuredImage)}
            alt=""
            className="blog-preview__hero mb-4"
          />
        )}
        <p className="small text-uppercase fw-semibold mb-2" style={{ color: 'var(--color-primary)' }}>
          Preview · {readingHint} min read
        </p>
        <h1 className="display-5 mb-3">{form.title || 'Untitled'}</h1>
        {form.excerpt && <p className="lead mb-4" style={{ color: 'var(--color-text-muted)' }}>{form.excerpt}</p>}
        <BlogProse html={form.content || ''} />
      </div>
    );
  }

  return (
    <div>
      <div className="app-page__header d-flex flex-wrap justify-content-between gap-3">
        <div>
          <Breadcrumb
            items={[
              { label: 'App', to: ROUTES.DASHBOARD },
              { label: 'Blogs', to: ROUTES.APP_BLOGS },
              { label: isNew ? 'New' : 'Edit' },
            ]}
          />
          <h2 className="app-page__title h3 mb-0">{isNew ? 'New article' : 'Edit article'}</h2>
          <p className="app-page__desc mb-0">
            {lastSavedAt
              ? `Autosaved ${lastSavedAt.toLocaleTimeString()}`
              : 'Autosave every 20 seconds while you write'}
            {' · '}~{readingHint} min read
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2 align-items-start">
          <Button
            as={Link}
            to={blogId ? `/app/blogs/${blogId}/edit?preview=1` : '#'}
            variant="ghost"
            size="sm"
            className="d-inline-flex align-items-center gap-1"
            onClick={(e) => {
              if (!blogId) {
                e.preventDefault();
                persist({ silent: true }).then((b) => {
                  if (b) navigate(`/app/blogs/${b.id}/edit?preview=1`);
                });
              }
            }}
          >
            <Eye size={15} /> Preview
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            loading={saving}
            className="d-inline-flex align-items-center gap-1"
            onClick={() => persist()}
          >
            <Save size={15} /> Save draft
          </Button>
          {form.status === 'published' ? (
            <Button type="button" variant="ghost" size="sm" onClick={handleUnpublish}>
              Unpublish
            </Button>
          ) : (
            <Button
              type="button"
              variant="brand"
              size="sm"
              className="d-inline-flex align-items-center gap-1"
              onClick={handlePublish}
            >
              <Send size={15} /> Publish
            </Button>
          )}
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="app-panel blog-write-panel">
            <input
              className="blog-title-input"
              placeholder="Article title"
              value={form.title}
              onChange={(e) => setField('title', e.target.value)}
            />
            <textarea
              className="blog-excerpt-input"
              placeholder="Short excerpt / summary"
              rows={2}
              value={form.excerpt}
              onChange={(e) => setField('excerpt', e.target.value)}
            />
            <RichTextEditor
              value={form.content}
              onChange={(html) => setField('content', html)}
              onUploadImage={handleContentImage}
            />
          </div>
        </div>

        <div className="col-lg-4">
          <div className="app-panel mb-3">
            <h3 className="app-panel__title">Publishing</h3>
            <p className="app-panel__desc text-capitalize">Status: {form.status}</p>
            <Input
              label="Slug"
              value={form.slug}
              onChange={(e) => {
                setSlugManual(true);
                setField('slug', slugifyClient(e.target.value));
              }}
              hint="URL-friendly identifier"
            />
            <div className="form-check mb-3">
              <input
                className="form-check-input"
                type="checkbox"
                id="featured"
                checked={form.isFeatured}
                onChange={(e) => setField('isFeatured', e.target.checked)}
              />
              <label className="form-check-label" htmlFor="featured">
                Featured article
              </label>
            </div>
            <label className="form-label fw-semibold">Featured image</label>
            {form.featuredImage && (
              <img
                src={resolveAssetUrl(form.featuredImage)}
                alt=""
                className="img-fluid rounded-3 mb-2 border"
                style={{ borderColor: 'var(--color-border)' }}
              />
            )}
            <input type="file" accept="image/*" className="form-control form-control-brand" onChange={handleFeaturedUpload} />
          </div>

          <div className="app-panel mb-3">
            <h3 className="app-panel__title">Taxonomy</h3>
            <Input
              label="Categories"
              value={form.categories}
              onChange={(e) => setField('categories', e.target.value)}
              hint="Comma-separated"
            />
            <Input
              label="Tags"
              value={form.tags}
              onChange={(e) => setField('tags', e.target.value)}
              hint="Comma-separated"
            />
          </div>

          <div className="app-panel">
            <h3 className="app-panel__title">SEO</h3>
            <Input label="SEO title" value={form.seoTitle} onChange={(e) => setField('seoTitle', e.target.value)} />
            <Input
              label="Meta description"
              value={form.metaDescription}
              onChange={(e) => setField('metaDescription', e.target.value)}
            />
            <Input
              label="Canonical URL"
              value={form.canonicalUrl}
              onChange={(e) => setField('canonicalUrl', e.target.value)}
              placeholder="https://"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogEditorPage;
