import { Moon, Sun } from 'lucide-react';
import { useAppDispatch, useTheme } from '@/hooks/redux';
import { toggleTheme } from '@/store/slices/themeSlice';
import { THEMES } from '@/constants';

const ThemeToggle = ({ className = '' }) => {
  const dispatch = useAppDispatch();
  const { mode } = useTheme();
  const isDark = mode === THEMES.DARK;

  return (
    <button
      type="button"
      className={`btn btn-ghost btn-sm d-inline-flex align-items-center gap-2 ${className}`}
      onClick={() => dispatch(toggleTheme())}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
      <span className="d-none d-md-inline">{isDark ? 'Light' : 'Dark'}</span>
    </button>
  );
};

export default ThemeToggle;
