/**
 * Error Handler Middleware
 * Standardizes all error responses from the backend
 * Returns consistent format: { success, message, errors: [{ field, message, type }] }
 */

/**
 * Format Mongoose validation errors into standardized format
 * @param {Object} err - Mongoose validation error
 * @returns {Array} - Array of formatted field errors
 */
const formatMongooseErrors = (err) => {
  const errors = [];
  
  Object.values(err.errors).forEach((error) => {
    errors.push({
      field: error.path || 'unknown',
      message: error.message,
      type: error.kind || 'validation',
      value: error.value !== undefined ? error.value : undefined
    });
  });
  
  return errors;
};

/**
 * Format Joi validation errors into standardized format
 * @param {Object} err - Joi validation error
 * @returns {Array} - Array of formatted field errors
 */
const formatJoiErrors = (err) => {
  if (!err.details || !Array.isArray(err.details)) {
    return [];
  }
  
  return err.details.map((detail) => ({
    field: detail.path.join('.') || 'unknown',
    message: detail.message,
    type: detail.type || 'validation',
    context: detail.context || undefined
  }));
};

/**
 * Format duplicate key errors into standardized format
 * @param {Object} err - MongoDB duplicate key error
 * @returns {Object} - Formatted error info
 */
const formatDuplicateKeyError = (err) => {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];
  
  return {
    errors: [{
      field: field || 'unknown',
      message: `This ${field} already exists`,
      type: 'duplicate',
      value
    }],
    message: `Duplicate value: ${field} already exists`
  };
};

/**
 * Main error handler middleware
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = [];

  console.error('[ErrorHandler]', err);

  // Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
    errors = [{
      field: err.path || 'id',
      message: `Invalid ${err.path || 'ID'} format`,
      type: 'cast_error'
    }];
  }

  // Mongoose ValidationError
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = formatMongooseErrors(err);
  }

  // MongoDB duplicate key error (code 11000)
  if (err.code === 11000) {
    statusCode = 409; // Conflict
    const dupInfo = formatDuplicateKeyError(err);
    message = dupInfo.message;
    errors = dupInfo.errors;
  }

  // Joi validation error (has details array)
  if (err.details && Array.isArray(err.details)) {
    statusCode = 400;
    message = 'Validation failed';
    errors = formatJoiErrors(err);
  }

  // JSON.parse error
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON format';
    errors = [{
      field: 'body',
      message: 'Request body contains invalid JSON',
      type: 'parse_error'
    }];
  }

  // Build standardized response
  const response = {
    success: false,
    message,
    errors: errors.length > 0 ? errors : [{
      field: 'server',
      message: message,
      type: 'server_error'
    }]
  };

  // Add error summary for easier frontend consumption
  if (errors.length > 0) {
    response.errorSummary = errors
      .map(e => `${e.field}: ${e.message}`)
      .join(', ');
  }

  // Include stack trace in development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
