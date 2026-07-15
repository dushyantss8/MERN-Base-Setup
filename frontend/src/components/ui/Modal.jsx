import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Modal = ({ open, onClose, title, children, size = 'md' }) => {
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

  const maxWidth = { sm: 400, md: 560, lg: 720 }[size] || 560;

  return (
    <AnimatePresence>
      {open && (
        <div className="modal d-block" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <motion.div
            className="modal-backdrop show"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{ zIndex: 1050 }}
          />
          <div className="modal-dialog modal-dialog-centered" style={{ zIndex: 1055, maxWidth }}>
            <motion.div
              className="modal-content border-0"
              style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)' }}
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
            >
              <div className="modal-header border-0 pb-0">
                <h2 id="modal-title" className="modal-title h5">
                  {title}
                </h2>
                <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
              </div>
              <div className="modal-body">{children}</div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Modal;
