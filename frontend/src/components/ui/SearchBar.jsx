import { Search } from 'lucide-react';

const SearchBar = ({ value, onChange, placeholder = 'Search…', onSubmit }) => (
  <form
    className="position-relative"
    onSubmit={(e) => {
      e.preventDefault();
      onSubmit?.(value);
    }}
  >
    <Search
      size={18}
      className="position-absolute top-50 translate-middle-y ms-3"
      style={{ color: 'var(--color-text-muted)' }}
      aria-hidden
    />
    <input
      type="search"
      className="form-control form-control-brand ps-5"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      aria-label={placeholder}
    />
  </form>
);

export default SearchBar;
