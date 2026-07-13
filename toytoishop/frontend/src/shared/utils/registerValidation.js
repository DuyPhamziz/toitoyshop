import DOMPurify from "dompurify";

const shouldLog = import.meta.env.VITE_DEBUG_LOGS === "true";
const debugLog = (...args) => {
  if (shouldLog) {
    console.log(...args);
  }
};

/**
 * Sanitize input to prevent XSS attacks
 * @param {string} input - Raw user input
 * @returns {string} - Sanitized input
 */
export const sanitizeInput = (input) => {
  debugLog("🧹 Sanitizing input:", input);
  const sanitized = DOMPurify.sanitize(input, { ALLOWED_TAGS: [] });
  debugLog("✅ Sanitized result:", sanitized);
  return sanitized;
};

/**
 * Calculate password strength (0-4 scale)
 * @param {string} pwd - Password to check
 * @returns {number} - Strength score (0-4)
 */
export const calculatePasswordStrength = (pwd) => {
  debugLog("🔐 Calculating password strength for:", pwd ? "***" : "empty");
  let strength = 0;
  
  if (pwd.length >= 8) {
    strength++;
    debugLog("  ✓ Length >= 8 characters");
  }
  if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) {
    strength++;
    debugLog("  ✓ Contains both lowercase and uppercase");
  }
  if (/\d/.test(pwd)) {
    strength++;
    debugLog("  ✓ Contains numbers");
  }
  if (/[!@#$%^&*()_+|,.<>?-]/.test(pwd)) {
    strength++;
    debugLog("  ✓ Contains special characters");
  }
  
  debugLog("🎯 Password strength score:", strength, "/4");
  return strength;
};

/**
 * Validate username
 * @param {string} username - Username to validate
 * @returns {string|null} - Error message or null if valid
 */
export const validateUsername = (username) => {
  debugLog("👤 Validating username:", username);
  
  if (!username?.trim()) {
    debugLog("  ❌ Username is empty");
    return "Vui lòng nhập tên đăng nhập";
  }
  
  if (username.trim().length <= 6) {
    debugLog("  ❌ Username too short");
    return "Tên đăng nhập phải hơn 6 ký tự";
  }
  
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    debugLog("  ❌ Username contains invalid characters");
    return "Tên đăng nhập chỉ được chứa chữ cái, số và dấu gạch dưới";
  }
  
  debugLog("  ✅ Username is valid");
  return null;
};

/**
 * Validate full name
 * @param {string} fullName - Full name to validate
 * @returns {string|null} - Error message or null if valid
 */
export const validateFullName = (fullName) => {
  debugLog("👤 Validating full name:", fullName);
  
  if (!fullName?.trim()) {
    debugLog("  ❌ Full name is empty");
    return "Vui lòng nhập họ tên";
  }
  
  if (fullName.trim().length < 3) {
    debugLog("  ❌ Full name too short");
    return "Họ tên phải ít nhất 3 ký tự";
  }
  
  if (fullName.trim().split(/\s+/).length < 2) {
    debugLog("  ❌ Full name doesn't have both first and last name");
    return "Vui lòng nhập đầy đủ họ và tên";
  }
  
  if (!/^[a-zA-ZÀ-ỹ\s]+$/.test(fullName)) {
    debugLog("  ❌ Full name contains invalid characters");
    return "Họ tên chỉ được chứa chữ cái";
  }
  
  debugLog("  ✅ Full name is valid");
  return null;
};

/**
 * Validate email address
 * @param {string} email - Email to validate
 * @returns {string|null} - Error message or null if valid
 */
export const validateEmail = (email) => {
  debugLog("📧 Validating email:", email);
  
  if (!email.trim()) {
    debugLog("  ❌ Email is empty");
    return "Vui lòng nhập email";
  }
  
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    debugLog("  ❌ Email format is invalid");
    return "Email không hợp lệ";
  }
  
  debugLog("  ✅ Email is valid");
  return null;
};

/**
 * Validate phone number (Vietnam format)
 * @param {string} phone - Phone number to validate
 * @returns {string|null} - Error message or null if valid
 */
export const validatePhone = (phone) => {
  debugLog("📱 Validating phone:", phone);
  
  if (!phone.trim()) {
    debugLog("  ❌ Phone is empty");
    return "Vui lòng nhập số điện thoại";
  }
  
  if (!/^(\+84|0)[0-9]{9,10}$/.test(phone.replace(/\s/g, ""))) {
    debugLog("  ❌ Phone format is invalid");
    return "Số điện thoại không hợp lệ";
  }
  
  debugLog("  ✅ Phone is valid");
  return null;
};

/**
 * Validate password
 * @param {string} password - Password to validate
 * @returns {string|null} - Error message or null if valid
 */
export const validatePassword = (password) => {
  debugLog("🔒 Validating password");
  
  if (!password) {
    debugLog("  ❌ Password is empty");
    return "Vui lòng nhập mật khẩu";
  }
  
  if (password.length <= 6) {
    debugLog("  ❌ Password too short");
    return "Mật khẩu phải hơn 6 ký tự";
  }
  
  debugLog("  ✅ Password is valid");
  return null;
};

/**
 * Validate confirm password
 * @param {string} password - Original password
 * @param {string} confirmPassword - Confirmation password
 * @returns {string|null} - Error message or null if valid
 */
export const validateConfirmPassword = (password, confirmPassword) => {
  debugLog("🔄 Validating password confirmation");
  
  if (password !== confirmPassword) {
    debugLog("  ❌ Passwords don't match");
    return "Mật khẩu không khớp";
  }
  
  debugLog("  ✅ Passwords match");
  return null;
};

/**
 * Validate complete registration form
 * @param {Object} formData - Form data object
 * @returns {Object} - Error object with field names as keys
 */
export const validateRegisterForm = (formData) => {
  debugLog("📋 Starting full form validation");
  debugLog("Form data:", { ...formData, password: "***", confirmPassword: "***" });
  
  const errors = {};

  // Validate username
  const usernameError = validateUsername(formData.username);
  if (usernameError) errors.username = usernameError;

  // Validate full name
  const fullNameError = validateFullName(formData.fullName);
  if (fullNameError) errors.fullName = fullNameError;

  // Validate email
  const emailError = validateEmail(formData.email);
  if (emailError) errors.email = emailError;

  // Validate phone
  const phoneError = validatePhone(formData.phone);
  if (phoneError) errors.phone = phoneError;

  // Validate password
  const passwordError = validatePassword(formData.password);
  if (passwordError) errors.password = passwordError;

  // Validate confirm password
  const confirmPasswordError = validateConfirmPassword(
    formData.password,
    formData.confirmPassword
  );
  if (confirmPasswordError) errors.confirmPassword = confirmPasswordError;

  // Validate terms
  if (!formData.agreeTerms) {
    debugLog("  ❌ Terms not agreed");
    errors.agreeTerms = "Vui lòng chấp nhận điều khoản và chính sách bảo mật";
  }

  const errorCount = Object.keys(errors).length;
  debugLog(errorCount > 0 
    ? `❌ Validation failed with ${errorCount} error(s):` 
    : "✅ All validations passed"
  );
  debugLog("Errors:", errors);
  
  return errors;
};
