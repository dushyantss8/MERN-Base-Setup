import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Hexagon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import config from '@/config';
import { ROUTES } from '@/constants';
import { useAuth, useAppDispatch } from '@/hooks/redux';
import { logout } from '@/store/slices/authSlice';
import ThemeToggle from '@/components/ui/ThemeToggle';
import Button from '@/components/ui/Button';
import useScrollPosition from '@/hooks/useScrollPosition';
import notify from '@/helpers/notify';

const navLinks = [
  { to: '/#features', label: 'Features' },
  { to: '/#products', label: 'Products' },
  { to: ROUTES.BLOGS, label: 'Blogs' },
  { to: '/#testimonials', label: 'Stories' },
  { to: '/#faq', label: 'FAQ' },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const scrollY = useScrollPosition();
  const { isAuthenticated, user } = useAuth();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(logout());
    notify.success('Logged out');
    navigate(ROUTES.HOME);
  };

  return (
    <header className={`app-navbar sticky-top ${scrollY > 12 ? 'is-scrolled' : ''}`}>
      <nav className="container h-100 d-flex align-items-center justify-content-between">
        <Link to={ROUTES.HOME} className="navbar-brand-mark">
          <span className="mark">
            <Hexagon size={18} />
          </span>
          {config.appName}
        </Link>

        <div className="d-none d-lg-flex align-items-center gap-4">
          {navLinks.map((link) =>
            link.to.startsWith('/#') ? (
              <a key={link.to} href={link.to} className="text-decoration-none fw-medium" style={{ color: 'var(--color-text-muted)' }}>
                {link.label}
              </a>
            ) : (
              <NavLink
                key={link.to}
                to={link.to}
                className="text-decoration-none fw-medium"
                style={{ color: 'var(--color-text-muted)' }}
              >
                {link.label}
              </NavLink>
            )
          )}
        </div>

        <div className="d-none d-lg-flex align-items-center gap-2">
          <ThemeToggle />
          {isAuthenticated ? (
            <>
              <NavLink to={ROUTES.DASHBOARD} className="btn btn-ghost btn-sm">
                {user?.name?.split(' ')[0] || 'Dashboard'}
              </NavLink>
              <Button variant="brand" size="sm" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link to={ROUTES.LOGIN} className="btn btn-ghost btn-sm">
                Sign in
              </Link>
              <Link to={ROUTES.REGISTER} className="btn btn-brand btn-sm">
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="btn btn-ghost d-lg-none"
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            className="d-lg-none border-top"
            style={{ background: 'var(--color-surface)' }}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <div className="container py-3 d-flex flex-column gap-3">
              {navLinks.map((link) =>
                link.to.startsWith('/#') ? (
                  <a
                    key={link.to}
                    href={link.to}
                    className="fw-medium"
                    style={{ color: 'var(--color-text)' }}
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="fw-medium"
                    style={{ color: 'var(--color-text)' }}
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </Link>
                )
              )}
              <ThemeToggle />
              {isAuthenticated ? (
                <>
                  <Link to={ROUTES.DASHBOARD} className="btn btn-ghost" onClick={() => setOpen(false)}>
                    Dashboard
                  </Link>
                  <Button variant="brand" onClick={handleLogout}>
                    Log out
                  </Button>
                </>
              ) : (
                <>
                  <Link to={ROUTES.LOGIN} className="btn btn-ghost" onClick={() => setOpen(false)}>
                    Sign in
                  </Link>
                  <Link to={ROUTES.REGISTER} className="btn btn-brand" onClick={() => setOpen(false)}>
                    Get started
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
