import { useState } from "react";
import Input from "./Input";
import Button from "./Button";
import { ChevronDown, ChevronUp } from "lucide-react";

function DynamicFormSection({ section, index, renderField }) {
  const [isExpanded, setIsExpanded] = useState(section.expanded !== false);

  return (
    <div key={index} className="mb-6 bg-white rounded-2xl border border-border overflow-hidden">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-5 py-4 flex items-center justify-between bg-surface-primary hover:bg-surface-secondary transition-colors"
      >
        <h3 className="font-semibold text-content-primary">{section.title}</h3>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-content-tertiary" />
        ) : (
          <ChevronDown className="w-5 h-5 text-content-tertiary" />
        )}
      </button>

      {isExpanded && (
        <div className="p-5 space-y-4">
          {section.fields?.map(renderField)}
        </div>
      )}
    </div>
  );
}

/**
 * Dynamic Form Renderer
 *
 * Renders forms from JSON schema
 *
 * @param {Object} schema - Form schema
 * @param {Object} initialValues - Initial form values
 * @param {Function} onSubmit - Form submission handler
 * @param {Function} onChange - Change handler
 */
export default function DynamicForm({
  schema = {},
  initialValues = {},
  onSubmit,
  onChange,
  submitLabel = "Submit",
  cancelLabel = "Cancel",
  onCancel,
  loading = false,
  className = "",
}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const { fields = [], sections = [] } = schema;

  // Handle input change
  const handleChange = (name, value) => {
    const newValues = { ...values, [name]: value };
    setValues(newValues);

    // Clear error on change
    if (errors[name]) {
      setErrors({ ...errors, [name]: null });
    }

    onChange?.(newValues);
  };

  // Handle blur - mark field as touched
  const handleBlur = (name) => {
    setTouched({ ...touched, [name]: true });
    validateField(name);
  };

  // Validate single field
  const validateField = (name) => {
    const field = fields.find((f) => f.name === name);
    if (!field?.validation) return true;

    const value = values[name];
    let error = null;

    // Required validation
    if (field.validation.required && !value) {
      error = field.validation.message || `${field.label} is required`;
    }

    // Min length
    if (field.validation.minLength && value?.length < field.validation.minLength) {
      error = field.validation.message || `Minimum ${field.validation.minLength} characters`;
    }

    // Max length
    if (field.validation.maxLength && value?.length > field.validation.maxLength) {
      error = field.validation.message || `Maximum ${field.validation.maxLength} characters`;
    }

    // Pattern (regex)
    if (field.validation.pattern && value) {
      const regex = new RegExp(field.validation.pattern);
      if (!regex.test(value)) {
        error = field.validation.message || "Invalid format";
      }
    }

    // Custom validator
    if (field.validation.validator) {
      error = field.validation.validator(value, values);
    }

    setErrors((prev) => ({ ...prev, [name]: error }));
    return !error;
  };

  // Validate all fields
  const validateAll = () => {
    let isValid = true;
    const newErrors = {};

    fields.forEach((field) => {
      if (!validateField(field.name)) {
        newErrors[field.name] = errors[field.name];
        isValid = false;
      }
    });

    setErrors(newErrors);
    setTouched(fields.reduce((acc, f) => ({ ...acc, [f.name]: true }), {}));
    return isValid;
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateAll()) {
      onSubmit?.(values);
    }
  };

  // Render single field
  const renderField = (field) => {
    const value = values[field.name];
    const error = errors[field.name];
    const isTouched = touched[field.name];

    switch (field.type) {
      case "textarea":
        return (
          <textarea
            key={field.name}
            value={value || ""}
            onChange={(e) => handleChange(field.name, e.target.value)}
            onBlur={() => handleBlur(field.name)}
            placeholder={field.placeholder}
            rows={field.rows || 4}
            className={`
              w-full px-4 py-3 rounded-xl border-2 bg-white text-content-primary
              placeholder:text-content-tertiary transition-all duration-200
              focus:outline-none focus:ring-2
              ${error && isTouched
                ? "border-brand-error focus:border-brand-error focus:ring-red-100"
                : "border-border focus:border-primary focus:ring-primary-50"
              }
            `}
            disabled={field.disabled || loading}
          />
        );

      case "select":
        return (
          <div key={field.name} className="relative">
            <select
              value={value || ""}
              onChange={(e) => handleChange(field.name, e.target.value)}
              onBlur={() => handleBlur(field.name)}
              className={`
                w-full px-4 py-3 rounded-xl border-2 bg-white text-content-primary
                appearance-none cursor-pointer transition-all duration-200
                focus:outline-none focus:ring-2
                ${error && isTouched
                  ? "border-brand-error focus:border-brand-error"
                  : "border-border focus:border-primary"
                }
              `}
              disabled={field.disabled || loading}
            >
              <option value="">{field.placeholder || "Select..."}</option>
              {field.options?.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-content-tertiary pointer-events-none" />
          </div>
        );

      case "checkbox":
        return (
          <label key={field.name} className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={value || false}
              onChange={(e) => handleChange(field.name, e.target.checked)}
              className="w-5 h-5 rounded border-2 border-border text-primary focus:ring-primary focus:ring-offset-2"
              disabled={field.disabled || loading}
            />
            <span className="text-content-secondary">{field.label}</span>
          </label>
        );

      case "radio":
        return (
          <div key={field.name} className="space-y-2">
            {field.options?.map((opt) => (
              <label key={opt.value} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name={field.name}
                  value={opt.value}
                  checked={value === opt.value}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  className="w-5 h-5 border-2 border-border text-primary focus:ring-primary"
                  disabled={field.disabled || loading}
                />
                <span className="text-content-secondary">{opt.label}</span>
              </label>
            ))}
          </div>
        );

      case "date":
        return (
          <Input
            key={field.name}
            type="date"
            value={value || ""}
            onChange={(e) => handleChange(field.name, e.target.value)}
            onBlur={() => handleBlur(field.name)}
            placeholder={field.placeholder}
            error={isTouched ? error : null}
            disabled={field.disabled || loading}
          />
        );

      case "phone":
        return (
          <Input
            key={field.name}
            type="tel"
            value={value || ""}
            onChange={(e) => handleChange(field.name, e.target.value)}
            onBlur={() => handleBlur(field.name)}
            placeholder={field.placeholder || "0123 456 789"}
            error={isTouched ? error : null}
            disabled={field.disabled || loading}
          />
        );

      case "email":
        return (
          <Input
            key={field.name}
            type="email"
            value={value || ""}
            onChange={(e) => handleChange(field.name, e.target.value)}
            onBlur={() => handleBlur(field.name)}
            placeholder={field.placeholder || "email@example.com"}
            error={isTouched ? error : null}
            disabled={field.disabled || loading}
          />
        );

      case "number":
        return (
          <Input
            key={field.name}
            type="number"
            value={value || ""}
            onChange={(e) => handleChange(field.name, e.target.value)}
            onBlur={() => handleBlur(field.name)}
            placeholder={field.placeholder}
            error={isTouched ? error : null}
            disabled={field.disabled || loading}
          />
        );

      case "text":
      default:
        return (
          <Input
            key={field.name}
            type="text"
            value={value || ""}
            onChange={(e) => handleChange(field.name, e.target.value)}
            onBlur={() => handleBlur(field.name)}
            placeholder={field.placeholder}
            error={isTouched ? error : null}
            disabled={field.disabled || loading}
          />
        );
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`space-y-4 ${className}`}>
      {/* Render sections first */}
      {sections.map((section, index) => (
        <DynamicFormSection
          key={index}
          section={section}
          index={index}
          renderField={renderField}
        />
      ))}

      {/* Render standalone fields */}
      {fields.length > 0 && !sections.length && (
        <div className="space-y-4">
          {fields.map(renderField)}
        </div>
      )}

      {/* Form Actions */}
      <div className="flex gap-3 pt-4">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={loading}
            className="flex-1"
          >
            {cancelLabel}
          </Button>
        )}
        <Button
          type="submit"
          variant="primary"
          loading={loading}
          className="flex-1"
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

/**
 * Checkout Form Schema Example
 */
export const checkoutFormSchema = {
  sections: [
    {
      title: "Thông tin người nhận",
      expanded: true,
      fields: [
        {
          name: "fullName",
          type: "text",
          label: "Họ và tên",
          placeholder: "Nguyễn Văn A",
          required: true,
          validation: {
            required: true,
            minLength: 2,
            message: "Vui lòng nhập họ tên",
          },
        },
        {
          name: "phone",
          type: "phone",
          label: "Số điện thoại",
          placeholder: "0123 456 789",
          required: true,
          validation: {
            required: true,
            pattern: "^[0-9]{10,11}$",
            message: "Số điện thoại không hợp lệ",
          },
        },
      ],
    },
    {
      title: "Địa chỉ giao hàng",
      expanded: true,
      fields: [
        {
          name: "province",
          type: "select",
          label: "Tỉnh/Thành phố",
          placeholder: "Chọn tỉnh/thành",
          required: true,
          options: [
            { value: "hcm", label: "TP. Hồ Chí Minh" },
            { value: "hn", label: "TP. Hà Nội" },
            { value: "dn", label: "TP. Đà Nẵng" },
          ],
        },
        {
          name: "district",
          type: "select",
          label: "Quận/Huyện",
          placeholder: "Chọn quận/huyện",
          required: true,
        },
        {
          name: "ward",
          type: "select",
          label: "Phường/Xã",
          placeholder: "Chọn phường/xã",
          required: true,
        },
        {
          name: "address",
          type: "textarea",
          label: "Địa chỉ chi tiết",
          placeholder: "Số nhà, đường,...",
          rows: 3,
          required: true,
          validation: {
            required: true,
            minLength: 10,
            message: "Vui lòng nhập địa chỉ chi tiết",
          },
        },
      ],
    },
    {
      title: "Thông tin bổ sung",
      expanded: false,
      fields: [
        {
          name: "notes",
          type: "textarea",
          label: "Ghi chú đơn hàng",
          placeholder: "Ghi chú cho người bán...",
          rows: 3,
        },
      ],
    },
  ],
};
