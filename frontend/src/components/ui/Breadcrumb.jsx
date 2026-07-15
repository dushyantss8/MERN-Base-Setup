import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const Breadcrumb = ({ items = [] }) => (
  <nav aria-label="breadcrumb">
    <ol className="breadcrumb mb-0">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <li key={item.label} className={`breadcrumb-item ${isLast ? 'active' : ''}`} aria-current={isLast ? 'page' : undefined}>
            {isLast || !item.to ? (
              item.label
            ) : (
              <Link to={item.to} className="d-inline-flex align-items-center gap-1">
                {item.label}
                <ChevronRight size={14} className="d-none" />
              </Link>
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);

export default Breadcrumb;
