import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAdminAuth } from '@/hooks/redux';
import { adminLogout } from '@/admin/store/adminAuthSlice';
import { ADMIN_ROUTES } from '@/admin/constants';
import notify from '@/helpers/notify';
import ThemeToggle from '@/components/ui/ThemeToggle';
import AdminBreadcrumb from './AdminBreadcrumb';

const AdminTopbar = ({
  breadcrumbs = [],
  collapsed = false,
  onToggleMobile,
  onToggleCollapse,
}) => {
  const { user } = useAdminAuth();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(adminLogout());
    notify.success('Signed out of admin panel');
    navigate(ADMIN_ROUTES.LOGIN);
  };

  return (
    <header className="admin-topbar">
      <div className="admin-topbar__left">
        <button
          type="button"
          className="admin-topbar__menu btn btn-link d-lg-none"
          onClick={onToggleMobile}
          aria-label="Open sidebar"
        >
          <i className="bi bi-list fs-4" />
        </button>
        <button
          type="button"
          className="admin-topbar__menu btn btn-link d-none d-lg-inline-flex"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <i className={`bi bi-${collapsed ? 'layout-sidebar-inset' : 'layout-sidebar'} fs-5`} />
        </button>
        <div>
          {breadcrumbs.length > 0 && <AdminBreadcrumb items={breadcrumbs} />}
          <p className="admin-topbar__welcome mb-0">Administration</p>
        </div>
      </div>

      <div className="admin-topbar__right">
        <ThemeToggle className="admin-topbar__theme" />
        <div className="admin-topbar__user">
          <div className="admin-topbar__avatar">{user?.name?.charAt(0)?.toUpperCase() || 'A'}</div>
          <div className="d-none d-sm-block">
            <div className="admin-topbar__name">{user?.name}</div>
            <div className="admin-topbar__role">{user?.role?.replace('_', ' ')}</div>
          </div>
        </div>
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleLogout}>
          <i className="bi bi-box-arrow-right me-1" />
          Sign out
        </button>
      </div>
    </header>
  );
};

export default AdminTopbar;
