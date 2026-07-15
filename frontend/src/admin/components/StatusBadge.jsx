const StatusBadge = ({ active, label }) => {
  if (typeof active === 'boolean') {
    return (
      <span className={`admin-status-badge admin-status-badge--${active ? 'success' : 'danger'}`}>
        <span className="rounded-circle d-inline-block" style={{ width: 6, height: 6, background: 'currentColor' }} />
        {active ? 'Active' : 'Inactive'}
      </span>
    );
  }

  const variantMap = {
    super_admin: 'warning',
    admin: 'neutral',
    user: 'neutral',
    verified: 'success',
    unverified: 'danger',
    published: 'success',
    draft: 'neutral',
    archived: 'warning',
    featured: 'info',
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
  };

  return (
    <span className={`admin-status-badge admin-status-badge--${variantMap[label] || 'neutral'}`}>
      {String(label || '').replaceAll('_', ' ')}
    </span>
  );
};

export default StatusBadge;
