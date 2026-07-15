import { Outlet, Link } from 'react-router-dom';
import { Hexagon } from 'lucide-react';
import config from '@/config';
import { ROUTES } from '@/constants';
import ThemeToggle from '@/components/ui/ThemeToggle';

const AuthLayout = () => (
  <div className="auth-shell">
    <div className="position-absolute top-0 start-0 end-0 p-3 d-flex justify-content-between align-items-center">
      <Link to={ROUTES.HOME} className="navbar-brand-mark">
        <span className="mark">
          <Hexagon size={18} />
        </span>
        {config.appName}
      </Link>
      <ThemeToggle />
    </div>
    <Outlet />
  </div>
);

export default AuthLayout;
