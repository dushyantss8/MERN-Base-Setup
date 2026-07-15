import { useEffect } from 'react';

const ConfirmDialog = ({
  open,
  title = 'Confirm action',
  message = 'Are you sure you want to continue?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
  onConfirm,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal d-block" role="dialog" aria-modal="true">
      <div className="modal-backdrop show" onClick={onClose} role="presentation" />
      <div className="modal-dialog modal-dialog-centered" style={{ zIndex: 1055 }}>
        <div className="modal-content border-0 shadow">
          <div className="modal-header border-0">
            <h2 className="modal-title h5 mb-0">{title}</h2>
            <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
          </div>
          <div className="modal-body pt-0">
            <p className="mb-0 text-muted">{message}</p>
          </div>
          <div className="modal-footer border-0">
            <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={loading}>
              {cancelLabel}
            </button>
            <button
              type="button"
              className={`btn btn-${variant === 'danger' ? 'danger' : 'primary'}`}
              onClick={onConfirm}
              disabled={loading}
            >
              {loading && <span className="spinner-border spinner-border-sm me-2" />}
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
