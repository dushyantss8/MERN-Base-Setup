import { NavLink } from 'react-router-dom';
import { ADMIN_NAV } from '@/admin/constants';
import config from '@/config';

const AdminSidebar = ({
  mobile = false,
  collapsed = false,
  onNavigate,
  onToggleCollapse,
}) => (
  <aside
    className={[
      'admin-sidebar',
      mobile ? 'admin-sidebar--mobile' : '',
      collapsed && !mobile ? 'admin-sidebar--collapsed' : '',
    ]
      .filter(Boolean)
      .join(' ')}
  >
    <div className="admin-sidebar__brand">
      <div className="admin-sidebar__brand-main">
        <span className="admin-sidebar__mark">
          <i className="bi bi-shield-lock" />
        </span>
        <div className="admin-sidebar__brand-text">
          <div className="admin-sidebar__title">Admin</div>
          <div className="admin-sidebar__subtitle">{config.appName}</div>
        </div>
      </div>
    </div>

    <nav className="admin-sidebar__nav">
      {ADMIN_NAV.map(({ to, label, icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          title={label}
          className={({ isActive }) => `admin-sidebar__link ${isActive ? 'is-active' : ''}`}
          onClick={onNavigate}
        >
          <i className={`bi bi-${icon}`} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>

    <div className="admin-sidebar__footer">
      <span className="admin-sidebar__meta">Super Admin Console</span>
      {!mobile && (
        <button
          type="button"
          className="admin-sidebar__collapse"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <i className={`bi bi-${collapsed ? 'chevron-double-right' : 'chevron-double-left'}`} />
          <span className="admin-sidebar__collapse-label">{collapsed ? 'Expand' : 'Collapse'}</span>
        </button>
      )}
    </div>
  </aside>
);

export default AdminSidebar;
