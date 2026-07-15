import { Link } from 'react-router-dom';
import { ADMIN_ROUTES } from '@/admin/constants';

const AdminNotFoundPage = () => (
  <div className="admin-card text-center py-5">
    <div className="display-6 fw-bold mb-2">404</div>
    <h1 className="h4 mb-2">Page not found</h1>
    <p className="text-muted mb-4">The admin page you requested does not exist.</p>
    <Link to={ADMIN_ROUTES.DASHBOARD} className="btn btn-dark">
      Back to dashboard
    </Link>
  </div>
);

export default AdminNotFoundPage;
