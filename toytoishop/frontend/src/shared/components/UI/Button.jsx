import { forwardRef } from "react";
import { Loader2 } from "lucide-react";

/**
 * Modern Button Component
 *
 * Variants:
 * - primary: Indigo background, white text
 * - secondary: White background, indigo border
 * - accent: Pink background for CTAs
 * - ghost: No background, subtle hover
 * - danger: Red for destructive actions
 *
 * Sizes:
 * - sm: Small button
 * - md: Default size
 * - lg: Large button
 */
const Button = forwardRef(({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  fullWidth = false,
  className = "",
  ...props
}, ref) => {
  const baseStyles = "inline-flex items-center justify-center font-semibold transition-all duration-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

  const variants = {
    primary: "bg-primary text-white hover:bg-primary-dark focus:ring-primary shadow-md hover:shadow-lg",
    secondary: "bg-white text-primary border-2 border-primary hover:bg-primary-50 focus:ring-primary",
    accent: "bg-accent text-white hover:bg-accent-dark focus:ring-accent shadow-md hover:shadow-lg",
    ghost: "bg-transparent text-content-secondary hover:bg-surface-secondary focus:ring-gray-400",
    danger: "bg-brand-error text-white hover:bg-red-600 focus:ring-red-500 shadow-md",
    outline: "bg-transparent border-2 border-border text-content-secondary hover:bg-surface-primary hover:border-primary hover:text-primary",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm gap-1.5",
    md: "px-5 py-2.5 text-base gap-2",
    lg: "px-7 py-3.5 text-lg gap-2.5",
  };

  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={`
        ${baseStyles}
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? "w-full" : ""}
        ${className}
      `}
      {...props}
    >
      {loading && <Loader2 className="animate-spin h-4 w-4" />}
      {children}
    </button>
  );
});

Button.displayName = "Button";

export default Button;
