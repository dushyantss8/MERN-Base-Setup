import { Link } from 'react-router-dom';

const AdminBreadcrumb = ({ items = [] }) => (
  <nav aria-label="breadcrumb" className="admin-breadcrumb">
    <ol className="breadcrumb mb-0">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <li key={`${item.label}-${index}`} className={`breadcrumb-item ${isLast ? 'active' : ''}`}>
            {isLast || !item.to ? (
              <span>{item.label}</span>
            ) : (
              <Link to={item.to}>{item.label}</Link>
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);

export default AdminBreadcrumb;
