import { useState } from "react";

// ==============================
// INPUT COMPONENT
// ==============================

export default function Input({
  label,
  value,
  onChange,
  type = "number",
  placeholder = "",
  min,
  max,
  step = "any",
  required = false,
  prefix, // ₹ or %
}) {
  const [error, setError] = useState("");

  const handleChange = (e) => {
    let val = e.target.value;

    // Handle number safely
    if (type === "number") {
      if (val === "") {
        onChange(0);
        return;
      }

      const num = Number(val);

      if (isNaN(num)) {
        setError("Invalid number");
        return;
      }

      if (min !== undefined && num < min) {
        setError(`Minimum is ${min}`);
        return;
      }

      if (max !== undefined && num > max) {
        setError(`Maximum is ${max}`);
        return;
      }

      setError("");
      onChange(num);
    } else {
      setError("");
      onChange(val);
    }
  };

  const inputId = `input-${label?.replace(/\s+/g, "-").toLowerCase()}`;

  return (
    <div className="space-y-1">
      {/* LABEL */}
      <label
        htmlFor={inputId}
        className="text-sm text-gray-400 flex items-center gap-1"
      >
        {label}
        {required && <span className="text-red-400">*</span>}
      </label>

      {/* INPUT WRAPPER */}
      <div className="relative">
        {prefix && (
          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
            {prefix}
          </span>
        )}

        <input
          id={inputId}
          type={type}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          className={`w-full p-2 rounded bg-gray-700 focus:outline-none focus:ring-2 ${
            prefix ? "pl-6" : ""
          } ${
            error
              ? "border border-red-500 focus:ring-red-500"
              : "focus:ring-blue-500"
          }`}
        />
      </div>

      {/* ERROR MESSAGE */}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
