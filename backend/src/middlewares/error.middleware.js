import { StatusCodes } from 'http-status-codes';
import { ZodError } from 'zod';
import logger from '../utils/logger.js';
import ApiResponse from '../utils/ApiResponse.js';
import { AppError } from '../utils/AppError.js';
import config from '../config/index.js';

const handleZodError = (err) => {
  const issues = err.issues || [];
  const errors = issues.map((e) => ({
    field: e.path.join('.'),
    message: e.message,
  }));
  return { message: 'Validation failed', errors, statusCode: StatusCodes.BAD_REQUEST };
};

const handleCastError = (err) => ({
  message: `Invalid ${err.path}: ${err.value}`,
  errors: [],
  statusCode: StatusCodes.BAD_REQUEST,
});

const handleDuplicateKeyError = (err) => {
  const field = Object.keys(err.keyValue || {})[0] || 'field';
  return {
    message: `${field} already exists`,
    errors: [{ field, message: 'Duplicate value' }],
    statusCode: StatusCodes.CONFLICT,
  };
};

const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors || {}).map((e) => ({
    field: e.path,
    message: e.message,
  }));
  return { message: 'Database validation failed', errors, statusCode: StatusCodes.BAD_REQUEST };
};

const handleJWTError = () => ({
  message: 'Invalid token. Please log in again.',
  errors: [],
  statusCode: StatusCodes.UNAUTHORIZED,
});

const handleJWTExpiredError = () => ({
  message: 'Your token has expired. Please log in again.',
  errors: [],
  statusCode: StatusCodes.UNAUTHORIZED,
});

const notFoundHandler = (req, res, next) => {
  next(new AppError(`Cannot find ${req.originalUrl}`, StatusCodes.NOT_FOUND));
};

const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
  let message = err.message || 'Internal server error';
  let errors = err.errors || [];

  if (err instanceof ZodError) {
    ({ message, errors, statusCode } = handleZodError(err));
  } else if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors || [];
  } else if (err.name === 'MulterError') {
    statusCode = StatusCodes.BAD_REQUEST;
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'File is too large. Maximum size is 5MB.'
        : err.message || 'File upload failed';
    errors = [];
  } else if (err.name === 'CastError') {
    ({ message, errors, statusCode } = handleCastError(err));
  } else if (err.code === 11000) {
    ({ message, errors, statusCode } = handleDuplicateKeyError(err));
  } else if (err.name === 'ValidationError') {
    ({ message, errors, statusCode } = handleValidationErrorDB(err));
  } else if (err.name === 'JsonWebTokenError') {
    ({ message, errors, statusCode } = handleJWTError());
  } else if (err.name === 'TokenExpiredError') {
    ({ message, errors, statusCode } = handleJWTExpiredError());
  }

  if (statusCode >= 500) {
    logger.error('Unhandled error', {
      message: err.message,
      stack: err.stack,
      path: req.originalUrl,
      method: req.method,
      requestId: req.id,
    });
  } else {
    logger.warn(message, { path: req.originalUrl, requestId: req.id, errors });
  }

  const response = {
    statusCode,
    message,
    errors,
    data: null,
  };

  if (!config.isProduction && statusCode >= 500) {
    response.stack = err.stack;
  }

  return ApiResponse.error(res, response);
};

export { errorHandler, notFoundHandler };
