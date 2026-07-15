const StatCard = ({ label, value, hint, icon = 'bar-chart' }) => (
  <div className="admin-stat-card">
    <div>
      <div className="admin-stat-card__label">{label}</div>
      <div className="admin-stat-card__value">{value}</div>
      {hint && <div className="admin-stat-card__hint">{hint}</div>}
    </div>
    <div className="admin-stat-card__icon">
      <i className={`bi bi-${icon}`} />
    </div>
  </div>
);

export default StatCard;
