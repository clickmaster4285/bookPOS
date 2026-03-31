/**
 * Error Handler Utility
 * Parses backend validation errors and returns user-friendly verbose error messages
 */

/**
 * Extract field name from error path (e.g., "variants.0.sku" -> "Variant 1 SKU")
 */
const formatFieldName = (path) => {
  if (!path) return 'Field';
  
  // Field name mappings
  const fieldNames = {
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
  
  return fieldNames[path] || path.charAt(0).toUpperCase() + path.slice(1).replace(/([A-Z])/g, ' $1').trim();
};

/**
 * Parse backend validation errors and return formatted error messages
 * @param {any} error - The error object from API response
 * @returns {Object} - { title, description, fieldErrors: [] }
 */
export const parseError = (error) => {
  // Network errors
  if (!error?.response) {
    return {
      title: 'Network Error',
      description: 'Unable to connect to server. Please check your internet connection.',
      fieldErrors: []
    };
  }

  const status = error.response?.status;
  const data = error.response?.data;

  // NEW: Handle standardized error format from controllers
  // Format: { success: false, message: string, errors: [{ field, message, type }] }
  if (data?.errors && Array.isArray(data.errors)) {
    const fieldErrors = data.errors.map(err => ({
      field: err.field,
      fieldFormatted: formatFieldName(err.field),
      message: err.message,
      type: err.type || 'validation'
    }));

    // Group errors by field for display
    const uniqueFields = [...new Set(fieldErrors.map(e => e.fieldFormatted))];
    
    return {
      title: data.errorType === 'MISSING_FIELDS' ? 'Missing Required Fields' : 
             data.errorType === 'DUPLICATE' ? 'Duplicate Entry' : 
             data.errorType === 'VALIDATION' ? 'Validation Error' : 'Error',
      description: data.message || `Please fix the following ${uniqueFields.length} field(s):`,
      fieldErrors,
      summary: uniqueFields.join(', ')
    };
  }

  // Generic server errors
  if (status === 500) {
    return {
      title: 'Server Error',
      description: data?.message || 'An unexpected error occurred on the server.',
      fieldErrors: []
    };
  }

  if (status === 404) {
    return {
      title: 'Not Found',
      description: data?.message || 'The requested resource was not found.',
      fieldErrors: []
    };
  }

  if (status === 401 || status === 403) {
    return {
      title: 'Authentication Error',
      description: data?.message || 'You are not authorized to perform this action.',
      fieldErrors: []
    };
  }

  // Generic error
  return {
    title: 'Error',
    description: data?.message || 'An unexpected error occurred.',
    fieldErrors: []
  };
};

/**
 * Display error as a toast notification
 * @param {any} error - The error object from API response
 * @param {function} toast - The toast function to use
 */
export const showErrorToast = (error, toast) => {
  const parsed = parseError(error);
  
  if (parsed.fieldErrors.length > 0) {
    // Show detailed errors
    const errorList = parsed.fieldErrors
      .map(e => `• ${e.fieldFormatted}: ${e.message}`)
      .join('\n');
    
    toast.error(parsed.title, {
      description: parsed.description,
      duration: 5000,
    });
    
    // Also show individual field errors in a separate toast
    if (errorList) {
      toast.error('Field Errors', {
        description: errorList,
        duration: 6000,
      });
    }
  } else {
    // Show generic error
    toast.error(parsed.title, {
      description: parsed.description,
      duration: 4000,
    });
  }
};

/**
 * Validate required fields before submission (client-side check)
 * @param {Object} formData - The form data object
 * @param {Array<string>} requiredFields - Array of required field names (supports dot notation)
 * @returns {Object} - { valid: boolean, missing: [] }
 */
export const validateRequiredFields = (formData, requiredFields) => {
  const missing = [];
  
  const getValue = (obj, path) => {
    return path.split('.').reduce((prev, curr) => prev?.[curr], obj);
  };
  
  for (const field of requiredFields) {
    const value = getValue(formData, field);
    if (value === undefined || value === null || value === '') {
      missing.push(field);
    }
  }
  
  return {
    valid: missing.length === 0,
    missing,
    missingFormatted: missing.map(f => formatFieldName(f))
  };
};

export default {
  parseError,
  showErrorToast,
  validateRequiredFields,
  formatFieldName
};
