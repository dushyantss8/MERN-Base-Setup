/**
 * Format a date to ISO string or custom locale string
 */
const formatDate = (date, options = {}) => {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return null;

  if (options.iso) return d.toISOString();

  return d.toLocaleString(options.locale || 'en-US', {
    dateStyle: options.dateStyle || 'medium',
    timeStyle: options.timeStyle || 'short',
    ...options,
  });
};

const addMinutes = (date, minutes) => new Date(date.getTime() + minutes * 60_000);

const addDays = (date, days) => new Date(date.getTime() + days * 86_400_000);

const isExpired = (date) => new Date(date).getTime() < Date.now();

export { formatDate, addMinutes, addDays, isExpired };
