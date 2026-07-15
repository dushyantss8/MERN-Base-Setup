import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

const Button = forwardRef(
  (
    {
      children,
      variant = 'brand',
      size = 'md',
      className,
      loading = false,
      disabled,
      type = 'button',
      as: Component = 'button',
      ...props
    },
    ref
  ) => {
    const classes = clsx(
      'btn',
      {
        'btn-brand': variant === 'brand',
        'btn-ghost': variant === 'ghost',
        'btn-outline-secondary': variant === 'outline',
        'btn-link': variant === 'link',
        'btn-sm': size === 'sm',
        'btn-lg': size === 'lg',
      },
      className
    );

    const isButton = Component === 'button';

    return (
      <motion.span
        whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
        style={{ display: 'inline-block' }}
      >
        <Component
          ref={ref}
          type={isButton ? type : undefined}
          className={classes}
          disabled={isButton ? disabled || loading : undefined}
          aria-disabled={!isButton && (disabled || loading) ? true : undefined}
          {...props}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
              Please wait…
            </>
          ) : (
            children
          )}
        </Component>
      </motion.span>
    );
  }
);

Button.displayName = 'Button';

export default Button;
