import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  Shield,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { Avatar, Breadcrumb, Button } from '@/components/ui';
import { useAuth } from '@/hooks/redux';
import { ROUTES } from '@/constants';

const formatDate = (value) => {
  if (!value) return '—';
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(value));
  } catch {
    return '—';
  }
};

const DashboardPage = () => {
  const { user } = useAuth();

  const stats = [
    {
      label: 'Account status',
      value: user?.isActive === false ? 'Inactive' : 'Active',
      icon: CheckCircle2,
    },
    {
      label: 'Role',
      value: user?.role || 'user',
      icon: Shield,
    },
    {
      label: 'Email verified',
      value: user?.isEmailVerified ? 'Verified' : 'Pending',
      icon: Mail,
    },
    {
      label: 'Member since',
      value: formatDate(user?.createdAt),
      icon: UserRound,
    },
  ];

  return (
    <div>
      <div className="app-page__header">
        <Breadcrumb items={[{ label: 'App', to: ROUTES.DASHBOARD }, { label: 'Overview' }]} />
        <h2 className="app-page__title h3">Overview</h2>
        <p className="app-page__desc">
          Your authenticated workspace is ready. Extend this shell with domain modules when you start shipping features.
        </p>
      </div>

      <div className="row g-3 g-lg-4 mb-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="col-6 col-xl-3">
            <div className="app-stat-card">
              <div className="app-stat-card__icon">
                <Icon size={18} />
              </div>
              <p className="app-stat-card__label mb-0">{label}</p>
              <p className="app-stat-card__value mb-0 text-capitalize">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="app-panel h-100">
            <div className="d-flex align-items-start gap-3 mb-4">
              <Avatar src={user?.avatar} name={user?.name} size="lg" />
              <div className="min-w-0">
                <p className="small text-uppercase fw-semibold mb-1" style={{ color: 'var(--color-primary)', letterSpacing: '0.06em' }}>
                  Signed in
                </p>
                <h3 className="h4 mb-1 text-truncate">{user?.name}</h3>
                <p className="mb-0" style={{ color: 'var(--color-text-muted)' }}>
                  {user?.email}
                </p>
              </div>
            </div>

            <p className="mb-4" style={{ color: 'var(--color-text-muted)' }}>
              Manage your profile photo, preferences, and account details from the pages below.
            </p>

            <div className="d-flex flex-wrap gap-2">
              <Button as={Link} to={ROUTES.PROFILE} variant="brand" className="d-inline-flex align-items-center gap-2">
                Open profile <ArrowRight size={16} />
              </Button>
              <Button as={Link} to={ROUTES.SETTINGS} variant="ghost">
                Settings
              </Button>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="app-panel h-100">
            <div className="d-flex align-items-center gap-2 mb-2">
              <Sparkles size={18} style={{ color: 'var(--color-primary)' }} />
              <h3 className="app-panel__title mb-0">Getting started</h3>
            </div>
            <p className="app-panel__desc">
              Use this shell as a production foundation for your next SaaS or internal tool.
            </p>
            <ul className="app-checklist">
              <li>
                <span className="app-checklist__bullet">
                  <CheckCircle2 size={13} />
                </span>
                <span>Add domain models and repositories on the API</span>
              </li>
              <li>
                <span className="app-checklist__bullet">
                  <CheckCircle2 size={13} />
                </span>
                <span>
                  Create feature slices under <code>src/features</code>
                </span>
              </li>
              <li>
                <span className="app-checklist__bullet">
                  <CheckCircle2 size={13} />
                </span>
                <span>
                  Extend versioned endpoints under <code>/api/v1</code>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
