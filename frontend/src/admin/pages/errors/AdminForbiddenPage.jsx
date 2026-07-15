import { Link } from 'react-router-dom';
import { ADMIN_ROUTES } from '@/admin/constants';
import { useTheme } from '@/hooks/redux';
import '@/admin/styles/admin.scss';

const AdminForbiddenPage = () => {
  const { mode } = useTheme();

  return (
    <div className="admin-login" data-admin-theme={mode === 'dark' ? 'dark' : 'light'}>
      <div className="admin-login__card text-center">
        <div className="admin-login__mark mx-auto mb-3">
          <i className="bi bi-shield-x" />
        </div>
        <h1 className="admin-login__title">Access denied</h1>
        <p className="admin-login__lead">Only Super Admin accounts can access the admin panel.</p>
        <Link to={ADMIN_ROUTES.LOGIN} className="admin-login__submit d-inline-block text-decoration-none">
          Go to admin login
        </Link>
      </div>
    </div>
  );
};

export default AdminForbiddenPage;
