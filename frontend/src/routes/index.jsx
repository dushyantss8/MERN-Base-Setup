import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from '@/layout/MainLayout';
import AuthLayout from '@/layout/AuthLayout';
import AppLayout from '@/layout/AppLayout';
import { ProtectedRoute, GuestRoute, AuthOnlyRoute } from '@/components/common/ProtectedRoute';
import Loader from '@/components/ui/Loader';
import { ROUTES } from '@/constants';
import { adminRoutes } from '@/admin/routes';

const LandingPage = lazy(() => import('@/pages/landing/LandingPage'));
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'));
const VerifyEmailPage = lazy(() => import('@/pages/auth/VerifyEmailPage'));
const VerifyPendingPage = lazy(() => import('@/pages/auth/VerifyPendingPage'));
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));
const ProfilePage = lazy(() => import('@/pages/dashboard/ProfilePage'));
const SettingsPage = lazy(() => import('@/pages/dashboard/SettingsPage'));
const BlogsPage = lazy(() => import('@/pages/dashboard/blogs/BlogsPage'));
const BlogEditorPage = lazy(() => import('@/pages/dashboard/blogs/BlogEditorPage'));
const BlogsHomePage = lazy(() => import('@/pages/blog/BlogsHomePage'));
const BlogDetailPage = lazy(() => import('@/pages/blog/BlogDetailPage'));
const NotFoundPage = lazy(() => import('@/pages/errors/NotFoundPage'));

const withSuspense = (element) => (
  <Suspense fallback={<Loader fullScreen />}>{element}</Suspense>
);

const router = createBrowserRouter([
  ...adminRoutes,
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: withSuspense(<LandingPage />) },
      { path: 'blogs', element: withSuspense(<BlogsHomePage />) },
      { path: 'blogs/:slug', element: withSuspense(<BlogDetailPage />) },
      { path: '*', element: withSuspense(<NotFoundPage />) },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      {
        element: <GuestRoute />,
        children: [
          { path: 'login', element: withSuspense(<LoginPage />) },
          { path: 'register', element: withSuspense(<RegisterPage />) },
          { path: 'forgot-password', element: withSuspense(<ForgotPasswordPage />) },
          { path: 'reset-password', element: withSuspense(<ResetPasswordPage />) },
        ],
      },
      { path: 'verify-email', element: withSuspense(<VerifyEmailPage />) },
      {
        element: <AuthOnlyRoute />,
        children: [
          { path: 'verify-email/pending', element: withSuspense(<VerifyPendingPage />) },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: 'app',
        element: <AppLayout />,
        children: [
          { index: true, element: withSuspense(<DashboardPage />) },
          { path: 'profile', element: withSuspense(<ProfilePage />) },
          { path: 'settings', element: withSuspense(<SettingsPage />) },
          { path: 'blogs', element: withSuspense(<BlogsPage />) },
          { path: 'blogs/new', element: withSuspense(<BlogEditorPage />) },
          { path: 'blogs/:id/edit', element: withSuspense(<BlogEditorPage />) },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);

export default router;
