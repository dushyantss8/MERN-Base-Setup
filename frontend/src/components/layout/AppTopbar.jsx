import { Menu, PanelLeft } from 'lucide-react';
import { UserMenu } from '@/components/ui';

const AppTopbar = ({
  title = 'Overview',
  subtitle = 'Welcome back',
  collapsed = false,
  onToggleMobile,
  onToggleCollapse,
}) => (
  <header className="app-topbar">
    <div className="app-topbar__left">
      <button
        type="button"
        className="app-topbar__icon-btn d-lg-none"
        onClick={onToggleMobile}
        aria-label="Open sidebar"
      >
        <Menu size={20} />
      </button>
      <button
        type="button"
        className="app-topbar__icon-btn d-none d-lg-inline-flex"
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <PanelLeft size={18} />
      </button>
      <div className="min-w-0">
        <p className="app-topbar__eyebrow mb-0">{subtitle}</p>
        <h1 className="app-topbar__title mb-0 text-truncate">{title}</h1>
      </div>
    </div>

    <div className="app-topbar__right">
      <UserMenu />
    </div>
  </header>
);

export default AppTopbar;
