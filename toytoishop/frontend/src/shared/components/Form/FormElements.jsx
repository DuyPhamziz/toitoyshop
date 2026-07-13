import React from 'react';

// Form Input Component - Fix icon/text overlap
export const FormInput = ({
  label,
  name,
  type = 'text',
  placeholder,
  value,
  onChange,
  onFocus,
  onBlur,
  error,
  icon: Icon,
  hint,
  disabled = false,
  required = false,
  autoComplete,
  maxLength,
}) => {
  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-semibold text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="relative group">
        {Icon && (
          <Icon
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-amber-500 pointer-events-none transition-colors flex-shrink-0"
          />
        )}
        
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          maxLength={maxLength}
          className={`
            w-full px-4 py-3 rounded-lg border-2 transition-all outline-none
            disabled:bg-gray-100 disabled:cursor-not-allowed
            ${Icon ? 'pl-12' : ''}
            ${error
              ? 'border-red-400 bg-red-50 focus:ring-2 focus:ring-red-500'
              : 'border-gray-300 bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20'
            }
          `}
        />
      </div>

      {error && (
        <p className="text-sm text-red-600 flex items-center gap-1 mt-1">
          <span className="text-red-500">✕</span>
          {error}
        </p>
      )}

      {hint && !error && (
        <p className="text-xs text-gray-500 mt-1">
          {hint}
        </p>
      )}
    </div>
  );
};

// Form Textarea Component
export const FormTextarea = ({
  label,
  name,
  placeholder,
  value,
  onChange,
  error,
  rows = 4,
  hint,
  required = false,
  maxLength,
}) => {
  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-semibold text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
          {maxLength && (
            <span className="text-gray-500 font-normal ml-2">
              ({value.length}/{maxLength})
            </span>
          )}
        </label>
      )}

      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength}
        className={`
          w-full px-4 py-3 rounded-lg border-2 transition-all outline-none resize-none
          ${error
            ? 'border-red-400 bg-red-50 focus:ring-2 focus:ring-red-500'
            : 'border-gray-300 bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20'
          }
        `}
      />

      {error && (
        <p className="text-sm text-red-600 flex items-center gap-1 mt-1">
          <span className="text-red-500">✕</span>
          {error}
        </p>
      )}

      {hint && !error && (
        <p className="text-xs text-gray-500 mt-1">
          {hint}
        </p>
      )}
    </div>
  );
};

// Form Select Component
export const FormSelect = ({
  label,
  name,
  value,
  onChange,
  options,
  error,
  placeholder = 'Chọn một tùy chọn',
  icon: Icon,
  required = false,
}) => {
  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-semibold text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <div className="relative">
        {Icon && (
          <Icon
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none flex-shrink-0"
          />
        )}

        <select
          name={name}
          value={value}
          onChange={onChange}
          className={`
            w-full px-4 py-3 rounded-lg border-2 transition-all outline-none appearance-none bg-white cursor-pointer
            ${Icon ? 'pl-12' : ''}
            ${error
              ? 'border-red-400 bg-red-50 focus:ring-2 focus:ring-red-500'
              : 'border-gray-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20'
            }
          `}
        >
          <option value="">{placeholder}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Dropdown Arrow */}
        <svg
          className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>

      {error && (
        <p className="text-sm text-red-600 flex items-center gap-1 mt-1">
          <span className="text-red-500">✕</span>
          {error}
        </p>
      )}
    </div>
  );
};

// Form Checkbox Component
export const FormCheckbox = ({
  name,
  label,
  checked,
  onChange,
  error,
  required = false,
  disabled = false,
}) => {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-3 cursor-pointer group">
        <input
          type="checkbox"
          name={name}
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="w-5 h-5 rounded border-2 border-gray-300 text-amber-500 cursor-pointer focus:ring-2 focus:ring-amber-500 disabled:cursor-not-allowed disabled:bg-gray-100"
        />
        <span className={`text-sm ${disabled ? 'text-gray-400' : 'text-gray-700'}`}>
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </span>
      </label>

      {error && (
        <p className="text-sm text-red-600 flex items-center gap-1">
          <span className="text-red-500">✕</span>
          {error}
        </p>
      )}
    </div>
  );
};

// Password Strength Indicator
export const PasswordStrengthIndicator = ({ password }) => {
  const getStrength = () => {
    if (!password) return { level: 0, text: '', color: '' };

    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[!@#$%^&*]/.test(password)) strength++;

    const levels = [
      { level: 0, text: 'Quá yếu', color: 'bg-red-500' },
      { level: 1, text: 'Yếu', color: 'bg-red-400' },
      { level: 2, text: 'Trung bình', color: 'bg-yellow-500' },
      { level: 3, text: 'Mạnh', color: 'bg-blue-500' },
      { level: 4, text: 'Rất mạnh', color: 'bg-green-500' },
    ];

    return levels[strength] || levels[0];
  };

  const strength = getStrength();

  if (!password) return null;

  return (
    <div className="mt-2 space-y-2">
      <div className="flex gap-1">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${
              i < Math.ceil((strength.level / 4) * 4)
                ? strength.color
                : 'bg-gray-300'
            }`}
          />
        ))}
      </div>
      <p className="text-xs text-gray-600">
        Độ mạnh: <span className={`font-semibold`}>{strength.text}</span>
      </p>
    </div>
  );
};

// Form Loading State
export const FormLoadingOverlay = ({ visible }) => {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 shadow-xl">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 border-4 border-gray-200 rounded-full" />
            <div className="absolute inset-0 border-4 border-transparent border-t-amber-500 rounded-full animate-spin" />
          </div>
          <p className="text-gray-700 font-medium">Đang xử lý...</p>
        </div>
      </div>
    </div>
  );
};
