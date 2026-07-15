import { ValidationError } from '../utils/AppError.js';

/**
 * Creates a middleware that validates request data against a Zod schema.
 * Validates body, query, and params as defined in the schema shape.
 */
const validate = (schema) => async (req, _res, next) => {
  const result = await schema.safeParseAsync({
    body: req.body,
    query: req.query,
    params: req.params,
  });

  if (!result.success) {
    const errors = (result.error.issues || []).map((e) => ({
      field: e.path.filter((p) => p !== 'body' && p !== 'query' && p !== 'params').join('.') || e.path.join('.'),
      message: e.message,
    }));
    throw new ValidationError('Validation failed', errors);
  }

  if (result.data.body) req.body = result.data.body;
  if (result.data.query) req.query = result.data.query;
  if (result.data.params) req.params = result.data.params;

  next();
};

export default validate;
