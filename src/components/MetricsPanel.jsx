import { useMemo } from "react";
import { useTrading } from "../context/TradingContext";
import { calculatePosition } from "../utils/positionEngine";
import Metric from "./Metric";

// ==============================
// RISK CLASSIFIER
// ==============================

const getRiskLevel = (riskPercent) => {
  if (riskPercent > 2) return { label: "HIGH RISK", color: "text-red-400" };
  if (riskPercent > 1) return { label: "MEDIUM", color: "text-yellow-400" };
  return { label: "SAFE", color: "text-green-400" };
};

// ==============================
// MAIN COMPONENT
// ==============================

export default function MetricsPanel() {
  const { state } = useTrading();
  const { inputs } = state;

  const result = useMemo(() => {
    return calculatePosition({
      ...inputs,
      rr: inputs.rr,
      winRate: inputs.winRate || 50,
      leverage: inputs.leverage, // 🔥 PASS MARGIN
    });
  }, [inputs]);

  if (!result.valid) {
    return (
      <div className="bg-gray-800 p-6 rounded-xl text-center text-red-400">
        ⚠ {result.error || "Invalid trade setup"}
      </div>
    );
  }

  if (result.qty === 0) {
    return (
      <div className="bg-gray-800 p-6 rounded-xl text-center text-gray-400">
        Enter valid inputs to calculate position
      </div>
    );
  }

  const risk = getRiskLevel(result.riskPercent);

  return (
    <div className="bg-gray-800 p-6 rounded-xl space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">Trade Metrics</h2>
        <span className="text-xs px-2 py-1 bg-gray-700 rounded">
          {result.tradeType}
        </span>
      </div>

      {/* ==============================
          🔥 MARGIN INFO (NEW)
      ============================== */}
      <div className="grid grid-cols-2 gap-3 text-sm">
        <Metric label="Leverage" value={`${result.leverage}x`} />
        <Metric
          label="Effective Capital"
          value={result.effectiveCapital}
          type="currency"
          highlight
        />
      </div>

      {/* CORE */}
      <div className="grid grid-cols-2 gap-3 text-sm">
        <Metric label="Quantity" value={result.qty} />
        <Metric
          label="Risk"
          value={result.riskAmount}
          type="currency"
          highlight
        />
        <Metric label="Risk %" value={result.riskPercent} type="percent" />
        <Metric
          label="Exposure"
          value={result.exposurePercent}
          type="percent"
        />
      </div>

      {/* TARGET + RR */}
      <div className="grid grid-cols-2 gap-3 text-sm">
        <Metric label="Target Price" value={result.target} type="currency" />
        <Metric label="R:R Ratio" value={result.rrRatio} />
      </div>

      {/* 💰 REAL PROFIT */}
      <div className="grid grid-cols-3 gap-3 text-sm">
        <Metric
          label="Gross Profit"
          value={result.grossProfit}
          type="currency"
        />
        <Metric label="Charges" value={result.charges} type="currency" />
        <Metric
          label="Net Profit"
          value={result.reward}
          type="currency"
          highlight
        />
      </div>

      {/* MULTI TARGET */}
      <div className="grid grid-cols-3 gap-3 text-sm">
        <Metric label="T1" value={result.targets?.[0] || 0} type="currency" />
        <Metric label="T2" value={result.targets?.[1] || 0} type="currency" />
        <Metric label="T3" value={result.targets?.[2] || 0} type="currency" />
      </div>

      <div className="grid grid-cols-3 gap-3 text-sm">
        <Metric
          label="Profit T1"
          value={result.targetProfits?.[0] || 0}
          type="currency"
        />
        <Metric
          label="Profit T2"
          value={result.targetProfits?.[1] || 0}
          type="currency"
        />
        <Metric
          label="Profit T3"
          value={result.targetProfits?.[2] || 0}
          type="currency"
        />
      </div>

      {/* EXPECTANCY */}
      <div className="grid grid-cols-2 gap-3 text-sm">
        <Metric
          label="Expected Profit"
          value={result.expectedProfit}
          type="currency"
        />
        <Metric label="Break-even RR" value={result.breakevenRR} />
      </div>

      {/* SIMULATION */}
      <div className="grid grid-cols-2 gap-3 text-sm">
        <Metric
          label="Simulated Capital"
          value={result.simulation?.finalCapital || 0}
          type="currency"
        />
        <Metric
          label="Max Drawdown"
          value={result.simulation?.maxDrawdown || 0}
          type="percent"
        />
      </div>

      {/* RISK OF RUIN */}
      <Metric
        label="Risk of Ruin"
        value={result.riskOfRuin || 0}
        type="percent"
      />

      {/* RISK BAR */}
      <div>
        <div className="flex justify-between text-xs mb-1">
          <span>Risk Level</span>
          <span className={risk.color}>{risk.label}</span>
        </div>

        <div className="w-full bg-gray-700 rounded h-2 overflow-hidden">
          <div
            className={`h-full ${
              result.riskPercent > 2
                ? "bg-red-500"
                : result.riskPercent > 1
                  ? "bg-yellow-400"
                  : "bg-green-400"
            }`}
            style={{
              width: `${Math.min(result.riskPercent * 25, 100)}%`,
            }}
          />
        </div>
      </div>

      {/* TRADE PREVIEW */}
      <div className="bg-gray-900 p-4 rounded text-sm">
        <p>💰 If Win: ₹{result.reward}</p>
        <p>🔻 If Loss: ₹{result.riskAmount}</p>
      </div>

      {/* WARNINGS */}
      <div className="space-y-1 text-xs">
        {result.exposurePercent > 50 && (
          <p className="text-red-400">⚠ Over Exposure: &gt;50% capital</p>
        )}
        {result.riskPercent > 2 && (
          <p className="text-red-400">⚠ High Risk: &gt;2% per trade</p>
        )}
        {result.rrRatio < 1 && result.rrRatio > 0 && (
          <p className="text-yellow-400">⚠ Poor R:R</p>
        )}
        {result.riskPercent < 0.5 && (
          <p className="text-blue-400">ℹ Low Risk usage</p>
        )}
      </div>
    </div>
  );
}
