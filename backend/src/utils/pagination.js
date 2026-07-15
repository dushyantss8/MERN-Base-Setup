/**
 * Build pagination metadata from query params and total count
 */
const getPagination = ({ page = 1, limit = 10, total = 0 } = {}) => {
  const parsedPage = Math.max(1, Number(page) || 1);
  const parsedLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const totalPages = Math.ceil(total / parsedLimit) || 1;
  const skip = (parsedPage - 1) * parsedLimit;

  return {
    page: parsedPage,
    limit: parsedLimit,
    skip,
    total,
    totalPages,
    hasNextPage: parsedPage < totalPages,
    hasPrevPage: parsedPage > 1,
  };
};

export { getPagination };
