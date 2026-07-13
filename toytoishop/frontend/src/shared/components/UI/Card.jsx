/**
 * Card Component - Modern, clean card design
 *
 * Features:
 * - Hover effects
 * - Padding variants
 * - Optional header/footer
 */
export default function Card({
  children,
  className = "",
  hover = false,
  padding = "md",
  onClick,
}) {
  const paddings = {
    none: "",
    sm: "p-4",
    md: "p-5",
    lg: "p-6",
  };

  return (
    <div
      className={`
        bg-white rounded-2xl border border-border
        shadow-card
        ${hover ? "transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1 cursor-pointer" : ""}
        ${paddings[padding]}
        ${onClick ? "cursor-pointer" : ""}
        ${className}
      `}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

/**
 * Card Header Component
 */
export function CardHeader({ children, className = "" }) {
  return (
    <div className={`pb-4 border-b border-border mb-4 ${className}`}>
      {children}
    </div>
  );
}

/**
 * Card Title Component
 */
export function CardTitle({ children, className = "" }) {
  return (
    <h3 className={`text-lg font-semibold text-content-primary ${className}`}>
      {children}
    </h3>
  );
}

/**
 * Card Content Component
 */
export function CardContent({ children, className = "" }) {
  return <div className={className}>{children}</div>;
}

/**
 * Card Footer Component
 */
export function CardFooter({ children, className = "" }) {
  return (
    <div className={`pt-4 border-t border-border mt-4 ${className}`}>
      {children}
    </div>
  );
}
