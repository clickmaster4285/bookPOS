/**
 * Error Formatter Helper for Controllers
 * Reusable functions to format and send errors from controllers
 */

/**
 * Format validation error response
 * @param {Array<string>} requiredFields - Array of required field names
 * @param {Array<string>} missingFields - Array of missing field names from request
 * @returns {Object} - Error response object
 */
const formatMissingFieldsError = (requiredFields, missingFields) => {
  return {
    success: false,
    message: 'Missing required fields',
    errorType: 'MISSING_FIELDS',
    errors: missingFields.map(field => ({
      field,
      message: `${formatFieldName(field)} is required`,
      type: 'required'
    })),
    requiredFields,
    missingFields
  };
};

/**
 * Format duplicate entry error response
 * @param {Array<string>} fields - Array of duplicate field names
 * @returns {Object} - Error response object
 */
const formatDuplicateError = (fields) => {
  return {
    success: false,
    message: 'Duplicate entry',
    errorType: 'DUPLICATE',
    errors: fields.map(field => ({
      field,
      message: `${formatFieldName(field)} already exists`,
      type: 'duplicate'
    }))
  };
};

/**
 * Format Joi validation errors
 * @param {Object} joiError - Joi error object
 * @returns {Object} - Error response object
 */
const formatJoiError = (joiError) => {
  return {
    success: false,
    message: 'Validation failed',
    errorType: 'VALIDATION',
    errors: joiError.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message,
      type: detail.type || 'validation'
    }))
  };
};

/**
 * Format Mongoose validation error
 * @param {Object} mongooseError - Mongoose error object
 * @returns {Object} - Error response object
 */
const formatMongooseError = (mongooseError) => {
  const errors = Object.values(mongooseError.errors).map(err => ({
    field: err.path,
    message: err.message,
    type: err.kind || 'validation'
  }));
  
  return {
    success: false,
    message: 'Validation failed',
    errorType: 'VALIDATION',
    errors
  };
};

/**
 * Format field name for display
 * @param {string} field - Field name (e.g., 'firstName', 'phonePrimary')
 * @returns {string} - Formatted field name
 */
const formatFieldName = (field) => {
  const fieldLabels = {
    firstName: 'First Name',
    lastName: 'Last Name',
    phonePrimary: 'Primary Phone',
    phone: 'Phone',
    email: 'Email',
    name: 'Name',
    role: 'Role',
    productName: 'Product Name',
    sellingPrice: 'Selling Price',
    buyingPrice: 'Buying Price',
    category: 'Category',
    brand: 'Brand',
    description: 'Description',
    streetAddress: 'Street Address',
    city: 'City',
    state: 'State',
    zip: 'Zip Code',
    country: 'Country',
    customerGroup: 'Customer Group',
    status: 'Status',
    isActive: 'Active Status',
    designation: 'Designation',
    department: 'Department',
    hireDate: 'Hire Date',
    startTime: 'Start Time',
    endTime: 'End Time',
    workDays: 'Working Days',
    baseAmount: 'Base Salary',
    payType: 'Payment Type',
    paymentMethod: 'Payment Method',
    bankName: 'Bank Name',
    accountNumber: 'Account Number',
    emergencyContact: 'Emergency Contact',
    relationship: 'Relationship',
  };
  
  return fieldLabels[field] || field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1').trim();
};

/**
 * Check for missing required fields in request body
 * @param {Object} body - Request body
 * @param {Array<string>} requiredFields - Array of required field names
 * @returns {Object|null} - Error response if missing fields, null if all present
 */
const checkRequiredFields = (body, requiredFields) => {
  const missingFields = requiredFields.filter(field => {
    const value = body[field];
    return value === undefined || value === null || value === '';
  });
  
  if (missingFields.length > 0) {
    return formatMissingFieldsError(requiredFields, missingFields);
  }
  
  return null;
};

module.exports = {
  formatMissingFieldsError,
  formatDuplicateError,
  formatJoiError,
  formatMongooseError,
  formatFieldName,
  checkRequiredFields
};
