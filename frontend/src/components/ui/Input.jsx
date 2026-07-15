import { forwardRef } from 'react';
import clsx from 'clsx';

const Input = forwardRef(
  ({ label, error, hint, id, className, containerClassName, ...props }, ref) => {
    const inputId = id || props.name;

    return (
      <div className={clsx('mb-3', containerClassName)}>
        {label && (
          <label htmlFor={inputId} className="form-label fw-semibold">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={clsx('form-control form-control-brand', error && 'is-invalid', className)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...props}
        />
        {error && (
          <div id={`${inputId}-error`} className="invalid-feedback d-block">
            {error}
          </div>
        )}
        {hint && !error && <div className="form-text">{hint}</div>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
