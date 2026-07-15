import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAdminAuth } from '@/hooks/redux';
import { ADMIN_ROUTES, ADMIN_PANEL_ROLES } from '@/admin/constants';
import Loader from '@/components/ui/Loader';

export const AdminProtectedRoute = () => {
  const { isAuthenticated, user, status } = useAdminAuth();
  const location = useLocation();

  if (status === 'loading') return <Loader fullScreen />;

  if (!isAuthenticated) {
    return <Navigate to={ADMIN_ROUTES.LOGIN} replace state={{ from: location }} />;
  }

  if (user && !ADMIN_PANEL_ROLES.includes(user.role)) {
    return <Navigate to={ADMIN_ROUTES.FORBIDDEN} replace />;
  }

  return <Outlet />;
};

export const AdminGuestRoute = () => {
  const { isAuthenticated, user } = useAdminAuth();

  if (isAuthenticated && ADMIN_PANEL_ROLES.includes(user?.role)) {
    return <Navigate to={ADMIN_ROUTES.DASHBOARD} replace />;
  }

  return <Outlet />;
};

export default AdminProtectedRoute;
