import { useCallback, useEffect, useMemo, useState } from 'react';

const defaultPagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

/**
 * Reusable enterprise data table with server-side pagination, search, sorting,
 * filters, bulk selection, loading and empty states.
 */
const DataTable = ({
  columns = [],
  fetchData,
  filters: filterConfig = [],
  bulkActions = [],
  searchPlaceholder = 'Search…',
  rowKey = 'id',
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filters.',
}) => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [filters, setFilters] = useState({});
  const [selected, setSelected] = useState([]);
  const [pagination, setPagination] = useState(defaultPagination);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchData({
        page: pagination.page,
        limit: pagination.limit,
        search: debouncedSearch,
        sortBy,
        sortOrder,
        ...filters,
      });
      setRows(result.items || []);
      setPagination((prev) => ({ ...prev, ...(result.pagination || {}) }));
      setSelected([]);
    } catch (err) {
      setError(err.message || 'Failed to load data');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [fetchData, pagination.page, pagination.limit, debouncedSearch, sortBy, sortOrder, filters, reloadToken]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, [debouncedSearch, filters, sortBy, sortOrder]);

  const allSelected = rows.length > 0 && selected.length === rows.length;

  const toggleAll = () => {
    if (allSelected) setSelected([]);
    else setSelected(rows.map((row) => row[rowKey]));
  };

  const toggleRow = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const onSort = (column) => {
    if (!column.sortable) return;
    if (sortBy === column.key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column.key);
      setSortOrder('asc');
    }
  };

  const pageNumbers = useMemo(() => {
    const total = pagination.totalPages || 1;
    const current = pagination.page || 1;
    const windowSize = 5;
    let start = Math.max(1, current - Math.floor(windowSize / 2));
    let end = Math.min(total, start + windowSize - 1);
    start = Math.max(1, end - windowSize + 1);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [pagination.page, pagination.totalPages]);

  const refresh = () => setReloadToken((token) => token + 1);

  return (
    <div className="admin-data-table admin-card">
      <div className="admin-data-table__toolbar">
        <div className="admin-data-table__filters">
          <div className="input-group" style={{ minWidth: 220, maxWidth: 320 }}>
            <span className="input-group-text">
              <i className="bi bi-search" />
            </span>
            <input
              type="search"
              className="form-control"
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {filterConfig.map((filter) => (
            <select
              key={filter.key}
              className="form-select"
              style={{ width: 'auto', minWidth: 140 }}
              value={filters[filter.key] ?? ''}
              onChange={(e) => {
                const value = e.target.value;
                setFilters((prev) => {
                  const next = { ...prev };
                  if (value === '') delete next[filter.key];
                  else next[filter.key] = filter.parse ? filter.parse(value) : value;
                  return next;
                });
              }}
            >
              <option value="">{filter.label}</option>
              {filter.options.map((option) => (
                <option key={String(option.value)} value={String(option.value)}>
                  {option.label}
                </option>
              ))}
            </select>
          ))}
        </div>

        <div className="d-flex flex-wrap gap-2 align-items-center">
          {selected.length > 0 &&
            bulkActions.map((action) => (
              <button
                key={action.key}
                type="button"
                className={`btn btn-sm ${action.variant || 'btn-outline-secondary'}`}
                onClick={() => action.onClick(selected, { refresh })}
              >
                {action.label} ({selected.length})
              </button>
            ))}
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={refresh} disabled={loading}>
            <i className="bi bi-arrow-clockwise me-1" />
            Refresh
          </button>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              {bulkActions.length > 0 && (
                <th style={{ width: 42 }}>
                  <input type="checkbox" className="form-check-input" checked={allSelected} onChange={toggleAll} />
                </th>
              )}
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`${column.sortable ? 'is-sortable' : ''} ${sortBy === column.key ? 'is-sorted' : ''}`}
                  style={column.width ? { width: column.width } : undefined}
                  onClick={() => onSort(column)}
                >
                  {column.label}
                  {column.sortable && sortBy === column.key && (
                    <i className={`bi bi-caret-${sortOrder === 'asc' ? 'up' : 'down'}-fill ms-1`} />
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={columns.length + (bulkActions.length ? 1 : 0)} className="text-center py-5">
                  <div className="spinner-border spinner-border-sm text-secondary me-2" />
                  Loading…
                </td>
              </tr>
            )}

            {!loading && error && (
              <tr>
                <td colSpan={columns.length + (bulkActions.length ? 1 : 0)}>
                  <div className="admin-empty">
                    <i className="bi bi-exclamation-triangle" />
                    <div className="fw-semibold mb-1" style={{ color: 'var(--admin-text)' }}>
                      Failed to load
                    </div>
                    <p className="mb-3">{error}</p>
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={refresh}>
                      Try again
                    </button>
                  </div>
                </td>
              </tr>
            )}

            {!loading && !error && rows.length === 0 && (
              <tr>
                <td colSpan={columns.length + (bulkActions.length ? 1 : 0)}>
                  <div className="admin-empty">
                    <i className="bi bi-inbox" />
                    <div className="fw-semibold mb-1" style={{ color: 'var(--admin-text)' }}>
                      {emptyTitle}
                    </div>
                    <p className="mb-0">{emptyDescription}</p>
                  </div>
                </td>
              </tr>
            )}

            {!loading &&
              !error &&
              rows.map((row) => (
                <tr key={row[rowKey]}>
                  {bulkActions.length > 0 && (
                    <td>
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={selected.includes(row[rowKey])}
                        onChange={() => toggleRow(row[rowKey])}
                      />
                    </td>
                  )}
                  {columns.map((column) => (
                    <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <div className="admin-data-table__footer">
        <div className="small" style={{ color: 'var(--admin-muted)' }}>
          Showing {rows.length ? (pagination.page - 1) * pagination.limit + 1 : 0}–
          {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
        </div>
        <div className="d-flex align-items-center gap-2">
          <select
            className="form-select form-select-sm"
            style={{ width: 90 }}
            value={pagination.limit}
            onChange={(e) => setPagination((prev) => ({ ...prev, limit: Number(e.target.value), page: 1 }))}
          >
            {[10, 25, 50].map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>
          <nav>
            <ul className="pagination pagination-sm mb-0">
              <li className={`page-item ${!pagination.hasPrevPage ? 'disabled' : ''}`}>
                <button
                  type="button"
                  className="page-link"
                  onClick={() => setPagination((prev) => ({ ...prev, page: prev.page - 1 }))}
                  disabled={!pagination.hasPrevPage}
                >
                  Prev
                </button>
              </li>
              {pageNumbers.map((page) => (
                <li key={page} className={`page-item ${page === pagination.page ? 'active' : ''}`}>
                  <button
                    type="button"
                    className="page-link"
                    onClick={() => setPagination((prev) => ({ ...prev, page }))}
                  >
                    {page}
                  </button>
                </li>
              ))}
              <li className={`page-item ${!pagination.hasNextPage ? 'disabled' : ''}`}>
                <button
                  type="button"
                  className="page-link"
                  onClick={() => setPagination((prev) => ({ ...prev, page: prev.page + 1 }))}
                  disabled={!pagination.hasNextPage}
                >
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </div>
  );
};

export default DataTable;
