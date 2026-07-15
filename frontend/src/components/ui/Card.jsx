import clsx from 'clsx';

const Card = ({ children, className, hover = true, as: Component = 'div', ...props }) => (
  <Component className={clsx('surface-card p-4 h-100', !hover && 'surface-card--static', className)} {...props}>
    {children}
  </Component>
);

export default Card;
