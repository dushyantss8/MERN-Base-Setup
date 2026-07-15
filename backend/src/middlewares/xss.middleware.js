import filter from 'xss';

/**
 * Recursively sanitize strings against XSS
 */
const sanitizeValue = (value) => {
  if (typeof value === 'string') {
    return filter(value);
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, val]) => [key, sanitizeValue(val)])
    );
  }
  return value;
};

const xssSanitize = (req, _res, next) => {
  if (req.body) req.body = sanitizeValue(req.body);
  if (req.query) req.query = sanitizeValue(req.query);
  if (req.params) req.params = sanitizeValue(req.params);
  next();
};

export default xssSanitize;
