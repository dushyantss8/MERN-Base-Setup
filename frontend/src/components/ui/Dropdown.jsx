import { useEffect, useId, useRef, useState } from 'react';
import clsx from 'clsx';

const Dropdown = ({
  trigger,
  children,
  align = 'end',
  className = '',
  menuClassName = '',
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className={clsx('app-dropdown', className)} ref={rootRef}>
      <div
        className="app-dropdown__trigger"
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setOpen((value) => !value);
          }
        }}
        role="button"
        tabIndex={0}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
      >
        {typeof trigger === 'function' ? trigger({ open }) : trigger}
      </div>
      {open && (
        <div
          id={menuId}
          className={clsx('app-dropdown__menu', `app-dropdown__menu--${align}`, menuClassName)}
          role="menu"
        >
          {typeof children === 'function' ? children({ close: () => setOpen(false) }) : children}
        </div>
      )}
    </div>
  );
};

export const DropdownItem = ({
  children,
  onClick,
  to,
  as: Component = 'button',
  className = '',
  danger = false,
  ...rest
}) => {
  const shared = {
    className: clsx('app-dropdown__item', danger && 'app-dropdown__item--danger', className),
    role: 'menuitem',
    onClick,
    ...rest,
  };

  if (Component === 'button') {
    return (
      <button type="button" {...shared}>
        {children}
      </button>
    );
  }

  return (
    <Component to={to} {...shared}>
      {children}
    </Component>
  );
};

export default Dropdown;
