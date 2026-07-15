import { useEffect, useState } from 'react';
import { Outlet, useMatches } from 'react-router-dom';
import AdminSidebar from '@/admin/components/AdminSidebar';
import AdminTopbar from '@/admin/components/AdminTopbar';
import { useTheme } from '@/hooks/redux';
import { THEMES } from '@/constants';
import '@/admin/styles/admin.scss';

const SIDEBAR_KEY = 'af_admin_sidebar_collapsed';

const AdminLayout = () => {
  const { mode } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_KEY) === '1';
    } catch {
      return false;
    }
  });

  const matches = useMatches();
  const crumbs = matches
    .filter((match) => match.handle?.breadcrumb)
    .map((match) => ({
      label: typeof match.handle.breadcrumb === 'function' ? match.handle.breadcrumb(match) : match.handle.breadcrumb,
      to: match.pathname,
    }));

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0');
    } catch {
      // ignore storage failures
    }
  }, [collapsed]);

  const toggleCollapsed = () => setCollapsed((value) => !value);
  const adminTheme = mode === THEMES.DARK ? 'dark' : 'light';

  return (
    <div className={`admin-shell${collapsed ? ' admin-shell--collapsed' : ''}`} data-admin-theme={adminTheme}>
      <div className="d-none d-lg-block">
        <AdminSidebar collapsed={collapsed} onToggleCollapse={toggleCollapsed} />
      </div>

      {mobileOpen && (
        <div className="admin-sidebar-overlay" onClick={() => setMobileOpen(false)} role="presentation">
          <AdminSidebar mobile onNavigate={() => setMobileOpen(false)} />
        </div>
      )}

      <div className="admin-main">
        <AdminTopbar
          breadcrumbs={crumbs}
          collapsed={collapsed}
          onToggleMobile={() => setMobileOpen((open) => !open)}
          onToggleCollapse={toggleCollapsed}
        />
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
