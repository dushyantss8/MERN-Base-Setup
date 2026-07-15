import clsx from 'clsx';

const Badge = ({ children, variant = 'primary', className }) => {
  const map = {
    primary: 'text-bg-primary',
    success: 'text-bg-success',
    warning: 'text-bg-warning',
    danger: 'text-bg-danger',
    secondary: 'text-bg-secondary',
  };

  return <span className={clsx('badge rounded-pill', map[variant] || map.primary, className)}>{children}</span>;
};

export default Badge;
