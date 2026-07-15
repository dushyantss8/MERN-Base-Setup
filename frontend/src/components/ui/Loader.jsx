const Loader = ({ fullScreen = false, label = 'Loading…' }) => {
  if (fullScreen) {
    return (
      <div
        className="position-fixed top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center"
        style={{ background: 'color-mix(in srgb, var(--color-bg) 80%, transparent)', zIndex: 2000 }}
        role="status"
        aria-live="polite"
      >
        <div className="spinner-border text-primary" style={{ color: 'var(--color-primary)' }} />
        <p className="mt-3 mb-0 text-muted">{label}</p>
      </div>
    );
  }

  return (
    <div className="d-flex justify-content-center py-5" role="status">
      <div className="spinner-border" style={{ color: 'var(--color-primary)' }} />
      <span className="visually-hidden">{label}</span>
    </div>
  );
};

export default Loader;
