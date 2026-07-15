import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useLocation } from 'react-router-dom';
import { z } from 'zod';
import { useAppDispatch, useAdminAuth, useTheme } from '@/hooks/redux';
import { adminLogin } from '@/admin/store/adminAuthSlice';
import { ADMIN_ROUTES } from '@/admin/constants';
import notify from '@/helpers/notify';
import '@/admin/styles/admin.scss';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

const HIGHLIGHTS = [
  {
    icon: 'bi-shield-check',
    title: 'Secure access',
    text: 'Role-gated controls for Super Admins only',
  },
  {
    icon: 'bi-people',
    title: 'User management',
    text: 'Oversee accounts, roles, and platform activity',
  },
  {
    icon: 'bi-graph-up-arrow',
    title: 'Operational insight',
    text: 'Monitor health, usage, and key metrics at a glance',
  },
];

const AdminLoginPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { status } = useAdminAuth();
  const { mode } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const from = location.state?.from?.pathname || ADMIN_ROUTES.DASHBOARD;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    const result = await dispatch(adminLogin(values));
    if (adminLogin.fulfilled.match(result)) {
      notify.success('Welcome to the admin panel');
      navigate(from, { replace: true });
    } else {
      notify.error(result.payload || 'Login failed');
    }
  };

  return (
    <div className="admin-login" data-admin-theme={mode === 'dark' ? 'dark' : 'light'}>
      <div className="container-fluid g-0 admin-login__shell">
        <div className="row g-0 admin-login__row">
          <aside className="col-lg-5 col-xl-6 admin-login__aside">
            <div className="admin-login__aside-inner">
              <div className="admin-login__aside-brand">
                <span className="admin-login__mark" aria-hidden="true">
                  <i className="bi bi-shield-lock" />
                </span>
                <div>
                  <div className="admin-login__brand-title">Admin Panel</div>
                  <div className="admin-login__brand-subtitle">Enterprise control center</div>
                </div>
              </div>

              <div className="admin-login__aside-copy">
                <h1 className="admin-login__aside-heading">
                  Command your platform with confidence
                </h1>
                <p className="admin-login__aside-lead">
                  A secure workspace for Super Admins to manage users, monitor operations, and
                  keep the product running smoothly.
                </p>
              </div>

              <ul className="admin-login__highlights list-unstyled mb-0">
                {HIGHLIGHTS.map((item) => (
                  <li key={item.title} className="admin-login__highlight">
                    <span className="admin-login__highlight-icon" aria-hidden="true">
                      <i className={`bi ${item.icon}`} />
                    </span>
                    <div>
                      <div className="admin-login__highlight-title">{item.title}</div>
                      <div className="admin-login__highlight-text">{item.text}</div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="admin-login__aside-art" aria-hidden="true">
                <div className="admin-login__orb admin-login__orb--one" />
                <div className="admin-login__orb admin-login__orb--two" />
                <div className="admin-login__panel">
                  <div className="admin-login__panel-row">
                    <span className="admin-login__panel-dot" />
                    <span className="admin-login__panel-bar" />
                  </div>
                  <div className="admin-login__panel-row">
                    <span className="admin-login__panel-dot admin-login__panel-dot--accent" />
                    <span className="admin-login__panel-bar admin-login__panel-bar--short" />
                  </div>
                  <div className="admin-login__panel-grid">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            </div>
          </aside>

          <main className="col-lg-7 col-xl-6 admin-login__main">
            <div className="admin-login__form-wrap">
              <div className="admin-login__mobile-brand d-lg-none">
                <span className="admin-login__mark" aria-hidden="true">
                  <i className="bi bi-shield-lock" />
                </span>
                <div>
                  <div className="admin-login__brand-title">Admin Panel</div>
                  <div className="admin-login__brand-subtitle">Super Admin access only</div>
                </div>
              </div>

              <div className="admin-login__form-header">
                <p className="admin-login__eyebrow">
                  <i className="bi bi-lock-fill me-1" aria-hidden="true" />
                  Restricted access
                </p>
                <h2 className="admin-login__title">Sign in</h2>
                <p className="admin-login__lead">
                  Authenticate with your Super Admin credentials to manage the platform.
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} noValidate className="admin-login__form">
                <div className="admin-login__field">
                  <label htmlFor="admin-email" className="admin-login__label">
                    Email
                  </label>
                  <div className="admin-login__input-wrap">
                    <i className="bi bi-envelope admin-login__input-icon" aria-hidden="true" />
                    <input
                      id="admin-email"
                      type="email"
                      autoComplete="username"
                      className={`admin-login__input${errors.email ? ' is-invalid' : ''}`}
                      placeholder="superadmin@example.com"
                      {...register('email')}
                    />
                  </div>
                  {errors.email && (
                    <span className="admin-login__error">{errors.email.message}</span>
                  )}
                </div>

                <div className="admin-login__field">
                  <label htmlFor="admin-password" className="admin-login__label">
                    Password
                  </label>
                  <div className="admin-login__input-wrap">
                    <i className="bi bi-key admin-login__input-icon" aria-hidden="true" />
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      className={`admin-login__input admin-login__input--password${errors.password ? ' is-invalid' : ''}`}
                      placeholder="Enter your password"
                      {...register('password')}
                    />
                    <button
                      type="button"
                      className="admin-login__password-toggle"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                    >
                      <i className={`bi bi-eye${showPassword ? '-slash' : ''}`} aria-hidden="true" />
                    </button>
                  </div>
                  {errors.password && (
                    <span className="admin-login__error">{errors.password.message}</span>
                  )}
                </div>

                <button
                  type="submit"
                  className="admin-login__submit"
                  disabled={status === 'loading'}
                >
                  {status === 'loading' ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" />
                      Signing in…
                    </>
                  ) : (
                    <>
                      Sign in to Admin
                      <i className="bi bi-arrow-right ms-2" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>

              <p className="admin-login__footnote">
                <i className="bi bi-shield-shaded me-1" aria-hidden="true" />
                Protected session · Authorized personnel only
              </p>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
