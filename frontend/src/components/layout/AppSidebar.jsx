import { NavLink } from 'react-router-dom';
import {
  ChevronsLeft,
  ChevronsRight,
  Hexagon,
  LayoutDashboard,
  Newspaper,
  Settings,
  User,
} from 'lucide-react';
import config from '@/config';
import { ROUTES } from '@/constants';

const NAV_LINKS = [
  { to: ROUTES.DASHBOARD, icon: LayoutDashboard, label: 'Overview', end: true },
  { to: ROUTES.APP_BLOGS, icon: Newspaper, label: 'Blogs' },
  { to: ROUTES.PROFILE, icon: User, label: 'Profile' },
  { to: ROUTES.SETTINGS, icon: Settings, label: 'Settings' },
];

const AppSidebar = ({
  mobile = false,
  collapsed = false,
  onNavigate,
  onToggleCollapse,
}) => (
  <aside
    className={[
      'app-sidebar',
      mobile ? 'app-sidebar--mobile' : '',
      collapsed && !mobile ? 'app-sidebar--collapsed' : '',
    ]
      .filter(Boolean)
      .join(' ')}
  >
    <div className="app-sidebar__brand">
      <NavLink to={ROUTES.HOME} className="app-sidebar__brand-link" onClick={onNavigate}>
        <span className="app-sidebar__mark">
          <Hexagon size={18} />
        </span>
        <span className="app-sidebar__brand-text">
          <span className="app-sidebar__title">{config.appName}</span>
          <span className="app-sidebar__subtitle">Workspace</span>
        </span>
      </NavLink>
    </div>

    <nav className="app-sidebar__nav" aria-label="App navigation">
      {NAV_LINKS.map(({ to, icon: Icon, label, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          title={label}
          className={({ isActive }) => `app-sidebar__link${isActive ? ' is-active' : ''}`}
          onClick={onNavigate}
        >
          <Icon size={18} className="app-sidebar__icon" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>

    <div className="app-sidebar__footer">
      <span className="app-sidebar__meta">Your product space</span>
      {!mobile && (
        <button
          type="button"
          className="app-sidebar__collapse"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
          <span className="app-sidebar__collapse-label">{collapsed ? 'Expand' : 'Collapse'}</span>
        </button>
      )}
    </div>
  </aside>
);

export default AppSidebar;
