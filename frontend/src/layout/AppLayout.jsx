import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AppSidebar from '@/components/layout/AppSidebar';
import AppTopbar from '@/components/layout/AppTopbar';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks/redux';

const SIDEBAR_KEY = 'af_app_sidebar_collapsed';

const PAGE_META = {
  [ROUTES.DASHBOARD]: { title: 'Overview', subtitle: 'Welcome back' },
  [ROUTES.PROFILE]: { title: 'Profile', subtitle: 'Account details' },
  [ROUTES.SETTINGS]: { title: 'Settings', subtitle: 'Preferences' },
  [ROUTES.APP_BLOGS]: { title: 'Blogs', subtitle: 'Your articles' },
  [ROUTES.APP_BLOG_NEW]: { title: 'New article', subtitle: 'Write & publish' },
};

const AppLayout = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0');
    } catch {
      // ignore storage failures
    }
  }, [collapsed]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const meta = PAGE_META[location.pathname] || (
    location.pathname.startsWith('/app/blogs/') && location.pathname.endsWith('/edit')
      ? { title: 'Edit article', subtitle: 'Write & publish' }
      : {
          title: 'Workspace',
          subtitle: user?.name ? `Hi, ${user.name.split(' ')[0]}` : 'Welcome back',
        }
  );

  const toggleCollapsed = () => setCollapsed((value) => !value);

  return (
    <div className={`app-shell${collapsed ? ' app-shell--collapsed' : ''}`}>
      <div className="d-none d-lg-block">
        <AppSidebar collapsed={collapsed} onToggleCollapse={toggleCollapsed} />
      </div>

      {mobileOpen && (
        <div
          className="app-sidebar-overlay"
          onClick={() => setMobileOpen(false)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setMobileOpen(false);
          }}
          role="presentation"
        >
          <div onClick={(event) => event.stopPropagation()} role="presentation">
            <AppSidebar mobile onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="app-main">
        <AppTopbar
          title={meta.title}
          subtitle={
            location.pathname === ROUTES.DASHBOARD && user?.name
              ? `Welcome back, ${user.name.split(' ')[0]}`
              : meta.subtitle
          }
          collapsed={collapsed}
          onToggleMobile={() => setMobileOpen((open) => !open)}
          onToggleCollapse={toggleCollapsed}
        />
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
