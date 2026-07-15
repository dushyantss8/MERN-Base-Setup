import { lazy, Suspense } from 'react';
import AdminLayout from '@/admin/layout/AdminLayout';
import { AdminProtectedRoute, AdminGuestRoute } from '@/admin/guards/AdminRoute';
import Loader from '@/components/ui/Loader';
import { ADMIN_ROUTES } from '@/admin/constants';

const AdminLoginPage = lazy(() => import('@/admin/pages/auth/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('@/admin/pages/dashboard/AdminDashboardPage'));
const UsersPage = lazy(() => import('@/admin/pages/users/UsersPage'));
const BlogsPage = lazy(() => import('@/admin/pages/blogs/BlogsPage'));
const BlogDetailPage = lazy(() => import('@/admin/pages/blogs/BlogDetailPage'));
const AdminForbiddenPage = lazy(() => import('@/admin/pages/errors/AdminForbiddenPage'));
const AdminNotFoundPage = lazy(() => import('@/admin/pages/errors/AdminNotFoundPage'));

const withSuspense = (element) => <Suspense fallback={<Loader fullScreen />}>{element}</Suspense>;

export const adminRoutes = [
  {
    element: <AdminGuestRoute />,
    children: [
      {
        path: ADMIN_ROUTES.LOGIN.replace(/^\//, ''),
        element: withSuspense(<AdminLoginPage />),
      },
    ],
  },
  {
    path: 'admin/forbidden',
    element: withSuspense(<AdminForbiddenPage />),
  },
  {
    element: <AdminProtectedRoute />,
    children: [
      {
        path: 'admin',
        element: <AdminLayout />,
        handle: { breadcrumb: 'Admin' },
        children: [
          {
            index: true,
            element: withSuspense(<AdminDashboardPage />),
            handle: { breadcrumb: 'Dashboard' },
          },
          {
            path: 'users',
            element: withSuspense(<UsersPage />),
            handle: { breadcrumb: 'Users' },
          },
          {
            path: 'blogs',
            element: withSuspense(<BlogsPage />),
            handle: { breadcrumb: 'Blogs' },
          },
          {
            path: 'blogs/:id',
            element: withSuspense(<BlogDetailPage />),
            handle: { breadcrumb: 'Blog details' },
          },
          {
            path: '*',
            element: withSuspense(<AdminNotFoundPage />),
          },
        ],
      },
    ],
  },
];

export default adminRoutes;
