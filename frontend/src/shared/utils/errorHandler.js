/**
 * Standardized error handling for API calls
 * Extracts meaningful error messages from various error types
 */
export class APIError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
    this.name = 'APIError';
  }
}

/**
 * Parse error response and return user-friendly message
 * @param {any} error - Error object from axios or React Query
 * @returns {Object} - { message, status, code, details }
 */
export function parseError(error) {
  // Network error (no response)
  if (!error.response) {
    if (error.request) {
      return {
        message: 'Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.',
        status: 0,
        code: 'NETWORK_ERROR',
        details: error.message,
      };
    }
    return {
      message: 'Có lỗi xảy ra. Vui lòng thử lại.',
      status: 0,
      code: 'ERROR',
      details: error.message,
    };
  }

  const { status, data } = error.response;
  const message = data?.message || data?.error || 'Có lỗi xảy ra';

  // Specific error handling by status code
  switch (status) {
    case 400:
      return {
        message: message || 'Yêu cầu không hợp lệ',
        status: 400,
        code: 'BAD_REQUEST',
        details: data?.errors || data,
      };
    case 401:
      return {
        message: 'Vui lòng đăng nhập lại',
        status: 401,
        code: 'UNAUTHORIZED',
        details: data,
      };
    case 403:
      return {
        message: 'Bạn không có quyền truy cập',
        status: 403,
        code: 'FORBIDDEN',
        details: data,
      };
    case 404:
      return {
        message: message || 'Không tìm thấy',
        status: 404,
        code: 'NOT_FOUND',
        details: data,
      };
    case 409:
      return {
        message: message || 'Dữ liệu đã tồn tại hoặc xung đột',
        status: 409,
        code: 'CONFLICT',
        details: data,
      };
    case 422:
      return {
        message: message || 'Dữ liệu không hợp lệ',
        status: 422,
        code: 'VALIDATION_ERROR',
        details: data?.errors || data,
      };
    case 500:
      return {
        message: 'Lỗi máy chủ. Vui lòng thử lại sau.',
        status: 500,
        code: 'SERVER_ERROR',
        details: data,
      };
    case 503:
      return {
        message: 'Máy chủ đang bảo trì. Vui lòng thử lại sau.',
        status: 503,
        code: 'SERVICE_UNAVAILABLE',
        details: data,
      };
    default:
      return {
        message: message || `Lỗi ${status}. Vui lòng thử lại.`,
        status,
        code: `ERROR_${status}`,
        details: data,
      };
  }
}

/**
 * Handle API error with optional toast notification
 * @param {any} error - Error object
 * @param {Function} onError - Optional callback for error handling
 */
export function handleAPIError(error, onError) {
  const parsedError = parseError(error);
  
  if (onError) {
    onError(parsedError);
  }
  
  // Log to console for debugging
  if (import.meta.env.DEV) {
    console.error('[API Error]', parsedError);
  }
  
  return parsedError;
}

/**
 * Check if error is due to network/connectivity
 */
export function isNetworkError(error) {
  return !error?.response || (error?.code && ['ECONNABORTED', 'ENOTFOUND', 'ECONNREFUSED'].includes(error.code));
}

/**
 * Check if error is authentication error
 */
export function isAuthError(error) {
  return error?.response?.status === 401;
}

/**
 * Check if error is validation error
 */
export function isValidationError(error) {
  return error?.response?.status === 422 || error?.response?.status === 400;
}

export default {
  APIError,
  parseError,
  handleAPIError,
  isNetworkError,
  isAuthError,
  isValidationError,
};
