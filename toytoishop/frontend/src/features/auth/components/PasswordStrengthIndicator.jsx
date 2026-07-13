import React from "react";

/**
 * Password strength indicator component
 * Shows visual bars and text indicating password strength (0-4 scale)
 */
export default function PasswordStrengthIndicator({ password, strength }) {
  if (!password) return null;

  const strengthLabels = ["Rất yếu", "Yếu", "Vừa", "Mạnh", "Rất mạnh"];
  const strengthColors = {
    1: { bar: "bg-red-500", text: "text-red-600" },
    2: { bar: "bg-yellow-500", text: "text-yellow-600" },
    3: { bar: "bg-blue-500", text: "text-blue-600" },
    4: { bar: "bg-green-500", text: "text-green-600" },
  };

  const currentColors = strengthColors[strength] || {
    bar: "bg-gray-200",
    text: "text-gray-600",
  };

  return (
    <div className="mt-3">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className={`h-2 flex-1 rounded-full transition-all ${
              index < strength ? currentColors.bar : "bg-gray-200"
            }`}
          />
        ))}
      </div>
      <p className={`text-xs mt-2 font-medium ${currentColors.text}`}>
        Độ mạnh: {strengthLabels[strength] || strengthLabels[0]}
      </p>
    </div>
  );
}
