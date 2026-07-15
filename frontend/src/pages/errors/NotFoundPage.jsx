import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants';

const NotFoundPage = () => (
  <div className="container py-5 text-center" style={{ minHeight: '60vh' }}>
    <p className="display-1 fw-bold" style={{ color: 'var(--color-primary)' }}>
      404
    </p>
    <h1 className="h3 mb-3">Page not found</h1>
    <p className="mb-4" style={{ color: 'var(--color-text-muted)' }}>
      The page you are looking for does not exist or has been moved.
    </p>
    <Link to={ROUTES.HOME} className="btn btn-brand">
      Back to home
    </Link>
  </div>
);

export default NotFoundPage;
