import { forwardRef } from "react";
import { AlertCircle, Check } from "lucide-react";

/**
 * Modern Input Component
 *
 * Features:
 * - Label support
 * - Error message display
 * - Success state
 * - Icon support (left/right)
 * - Helper text
 */
const Input = forwardRef(({
  label,
  error,
  success,
  helperText,
  leftIcon,
  rightIcon,
  className = "",
  containerClassName = "",
  type = "text",
  ...props
}, ref) => {
  const hasError = Boolean(error);
  const hasSuccess = Boolean(success) && !hasError;

  return (
    <div className={`w-full ${containerClassName}`}>
      {label && (
        <label className="block text-sm font-medium text-content-primary mb-1.5">
          {label}
          {props.required && <span className="text-brand-error ml-0.5">*</span>}
        </label>
      )}

      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-content-tertiary">
            {leftIcon}
          </div>
        )}

        <input
          ref={ref}
          type={type}
          className={`
            w-full px-4 py-2.5 rounded-xl border-2 bg-white text-content-primary
            placeholder:text-content-tertiary
            transition-all duration-200
            focus:outline-none focus:ring-2 focus:ring-offset-0
            disabled:bg-surface-secondary disabled:cursor-not-allowed
            ${hasError
              ? "border-brand-error focus:border-brand-error focus:ring-red-100"
              : hasSuccess
                ? "border-brand-success focus:border-brand-success focus:ring-green-100"
                : "border-border focus:border-primary focus:ring-primary-50"
            }
            ${leftIcon ? "pl-10" : ""}
            ${rightIcon || hasError || hasSuccess ? "pr-10" : ""}
            ${className}
          `}
          {...props}
        />

        {/* Right side icons */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          {hasError && <AlertCircle className="w-5 h-5 text-brand-error" />}
          {hasSuccess && !hasError && <Check className="w-5 h-5 text-brand-success" />}
          {!hasError && !hasSuccess && rightIcon}
        </div>
      </div>

      {/* Helper text or error message */}
      {(helperText || error) && (
        <p className={`mt-1.5 text-sm ${hasError ? "text-brand-error" : "text-content-tertiary"}`}>
          {error || helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = "Input";

export default Input;
