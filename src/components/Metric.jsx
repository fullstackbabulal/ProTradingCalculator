// ==============================
// SMART METRIC COMPONENT
// ==============================

export default function Metric({
  label,
  value,
  type = "number", // number | currency | percent
  highlight = false,
}) {
  // ==============================
  // FORMAT VALUE
  // ==============================

  const formatValue = () => {
    if (type === "currency") {
      return `₹${Number(value).toLocaleString()}`;
    }

    if (type === "percent") {
      return `${Number(value).toFixed(2)}%`;
    }

    return value;
  };

  // ==============================
  // COLOR LOGIC
  // ==============================

  const getColor = () => {
    if (type === "currency" || type === "number") {
      if (value > 0) return "text-green-400";
      if (value < 0) return "text-red-400";
    }

    return "text-white";
  };

  const color = getColor();

  return (
    <div
      className={`rounded p-3 transition ${
        highlight ? "bg-gray-700 border border-blue-500" : "bg-gray-700"
      }`}
    >
      <p className="text-gray-400 text-xs">{label}</p>

      <p className={`font-bold text-lg ${color}`}>{formatValue()}</p>
    </div>
  );
}
