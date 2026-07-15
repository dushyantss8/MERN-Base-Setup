import { Link } from 'react-router-dom';
import { Share2, MessageCircle, Globe, Hexagon } from 'lucide-react';
import config from '@/config';
import { ROUTES } from '@/constants';

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="border-top pt-5 pb-4 mt-auto" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
      <div className="container">
        <div className="row g-4 mb-5">
          <div className="col-lg-4">
            <div className="navbar-brand-mark mb-3">
              <span className="mark">
                <Hexagon size={18} />
              </span>
              {config.appName}
            </div>
            <p style={{ color: 'var(--color-text-muted)', maxWidth: 320 }}>
              A production-ready MERN foundation for SaaS, commerce, and enterprise products — clean architecture, secure auth, and polished UI.
            </p>
            <div className="d-flex gap-3 mt-3">
              <a href="https://github.com" aria-label="GitHub" style={{ color: 'var(--color-text-muted)' }}>
                <Share2 size={20} />
              </a>
              <a href="https://twitter.com" aria-label="Twitter" style={{ color: 'var(--color-text-muted)' }}>
                <MessageCircle size={20} />
              </a>
              <a href="https://linkedin.com" aria-label="LinkedIn" style={{ color: 'var(--color-text-muted)' }}>
                <Globe size={20} />
              </a>
            </div>
          </div>

          <div className="col-6 col-md-3 col-lg-2">
            <h6 className="fw-bold mb-3">Product</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              <li><a href="/#features" style={{ color: 'var(--color-text-muted)' }}>Features</a></li>
              <li><a href="/#products" style={{ color: 'var(--color-text-muted)' }}>Catalog</a></li>
              <li><Link to={ROUTES.BLOGS} style={{ color: 'var(--color-text-muted)' }}>Blogs</Link></li>
              <li><a href="/#faq" style={{ color: 'var(--color-text-muted)' }}>FAQ</a></li>
            </ul>
          </div>

          <div className="col-6 col-md-3 col-lg-2">
            <h6 className="fw-bold mb-3">Company</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              <li><span style={{ color: 'var(--color-text-muted)' }}>About</span></li>
              <li><span style={{ color: 'var(--color-text-muted)' }}>Careers</span></li>
              <li><span style={{ color: 'var(--color-text-muted)' }}>Contact</span></li>
            </ul>
          </div>

          <div className="col-md-6 col-lg-4">
            <h6 className="fw-bold mb-3">Stay in the loop</h6>
            <p className="small mb-3" style={{ color: 'var(--color-text-muted)' }}>
              Product updates and architecture notes. No spam.
            </p>
            <form
              className="d-flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
              }}
            >
              <input type="email" className="form-control form-control-brand" placeholder="you@company.com" aria-label="Email" required />
              <button type="submit" className="btn btn-brand text-nowrap">
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 pt-3 border-top" style={{ borderColor: 'var(--color-border)' }}>
          <p className="mb-0 small" style={{ color: 'var(--color-text-muted)' }}>
            © {year} {config.appName}. All rights reserved.
          </p>
          <div className="d-flex gap-3 small">
            <Link to={ROUTES.LOGIN} style={{ color: 'var(--color-text-muted)' }}>
              Sign in
            </Link>
            <span style={{ color: 'var(--color-text-muted)' }}>Privacy</span>
            <span style={{ color: 'var(--color-text-muted)' }}>Terms</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
