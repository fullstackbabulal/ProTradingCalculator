import React, { memo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { useTrading } from "../context/TradingContext";

// ==============================
// UTILITIES
// ==============================

const formatCurrency = (value) => `₹${Number(value).toLocaleString()}`;

// ==============================
// CUSTOM TOOLTIP
// ==============================

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="bg-gray-900 border border-gray-700 p-3 rounded shadow">
      <p className="text-gray-400 text-xs">Trade #{label}</p>
      <p className="text-green-400 font-bold">
        Equity: {formatCurrency(payload[0].value)}
      </p>
    </div>
  );
};

// ==============================
// MAIN COMPONENT
// ==============================

function EquityChart() {
  const { state } = useTrading();

  const data = state?.equity || [];

  // 🛑 EMPTY STATE
  if (!data.length) {
    return (
      <div className="bg-gray-800 p-6 rounded-xl text-center text-gray-400">
        No trades yet. Start trading to see equity curve.
      </div>
    );
  }

  return (
    <div className="bg-gray-800 p-6 rounded-xl">
      <h2 className="text-lg font-semibold mb-4">Equity Curve</h2>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />

          <XAxis dataKey="trade" tick={{ fill: "#9ca3af", fontSize: 12 }} />

          <YAxis
            tickFormatter={formatCurrency}
            tick={{ fill: "#9ca3af", fontSize: 12 }}
          />

          <Tooltip content={<CustomTooltip />} />

          <Line
            type="monotone"
            dataKey="equity"
            stroke="#22c55e"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default memo(EquityChart);
