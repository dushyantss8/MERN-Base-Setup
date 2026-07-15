import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Moon, Sun, User } from 'lucide-react';
import Avatar from './Avatar';
import Dropdown, { DropdownItem } from './Dropdown';
import { useAppDispatch, useAuth, useTheme } from '@/hooks/redux';
import { logout } from '@/store/slices/authSlice';
import { toggleTheme } from '@/store/slices/themeSlice';
import { ROUTES, THEMES } from '@/constants';
import notify from '@/helpers/notify';

const UserMenu = () => {
  const { user } = useAuth();
  const { mode } = useTheme();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isDark = mode === THEMES.DARK;

  const handleLogout = async (close) => {
    close?.();
    await dispatch(logout());
    notify.success('Logged out');
    navigate(ROUTES.HOME);
  };

  return (
    <Dropdown
      align="end"
      trigger={({ open }) => (
        <span className={`app-user-menu__trigger${open ? ' is-open' : ''}`}>
          <Avatar src={user?.avatar} name={user?.name} size="sm" />
          <span className="app-user-menu__meta d-none d-sm-flex">
            <span className="app-user-menu__name">{user?.name || 'Account'}</span>
            <span className="app-user-menu__role">{user?.role || 'user'}</span>
          </span>
          <ChevronDown size={16} className="app-user-menu__chevron d-none d-sm-inline" />
        </span>
      )}
    >
      {({ close }) => (
        <>
          <div className="app-user-menu__header">
            <Avatar src={user?.avatar} name={user?.name} size="md" />
            <div className="min-w-0">
              <p className="mb-0 fw-semibold text-truncate">{user?.name}</p>
              <p className="mb-0 small text-truncate" style={{ color: 'var(--color-text-muted)' }}>
                {user?.email}
              </p>
            </div>
          </div>
          <div className="app-dropdown__divider" />
          <DropdownItem as={Link} to={ROUTES.PROFILE} onClick={close}>
            <User size={16} />
            Profile
          </DropdownItem>
          <DropdownItem onClick={() => dispatch(toggleTheme())}>
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
            {isDark ? 'Light mode' : 'Dark mode'}
          </DropdownItem>
          <div className="app-dropdown__divider" />
          <DropdownItem danger onClick={() => handleLogout(close)}>
            <LogOut size={16} />
            Log out
          </DropdownItem>
        </>
      )}
    </Dropdown>
  );
};

export default UserMenu;
