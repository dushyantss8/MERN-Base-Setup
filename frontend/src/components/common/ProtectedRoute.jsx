import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/redux';
import { ROUTES } from '@/constants';
import Loader from '@/components/ui/Loader';

export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, status, user } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <Loader fullScreen />;

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location }} />;
  }

  if (!user?.isEmailVerified) {
    return <Navigate to={ROUTES.VERIFY_PENDING} replace />;
  }

  return children ? children : <Outlet />;
};

/** Authenticated but email may be unverified — used for pending verification page. */
export const AuthOnlyRoute = ({ children }) => {
  const { isAuthenticated, status, user } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <Loader fullScreen />;

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location }} />;
  }

  if (user?.isEmailVerified) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return children ? children : <Outlet />;
};

export const GuestRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated) {
    if (!user?.isEmailVerified) {
      return <Navigate to={ROUTES.VERIFY_PENDING} replace />;
    }
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return children ? children : <Outlet />;
};

export default ProtectedRoute;
