import { useTrading } from "../context/TradingContext";
import Input from "./Input";

// ==============================
// TRADE FORM
// ==============================

export default function TradeForm() {
  const { state, actions } = useTrading();
  const { inputs } = state;

  return (
    <div className="bg-gray-800 p-6 rounded-xl space-y-4">
      <h2 className="text-lg font-semibold">Trade Setup</h2>

      {/* ==============================
          PRICE INPUTS
      ============================== */}
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Entry Price"
          value={inputs.entry}
          onChange={(v) => actions.updateInput("entry", v)}
          min={0}
          step="0.01"
        />

        <Input
          label="Stop Loss"
          value={inputs.sl}
          onChange={(v) => actions.updateInput("sl", v)}
          min={0}
          step="0.01"
        />
      </div>

      {/* ==============================
          CAPITAL
      ============================== */}
      <Input
        label="Capital"
        value={inputs.capital}
        onChange={(v) => actions.updateInput("capital", v)}
        min={1}
        prefix="₹"
      />

      {/* ==============================
          🔥 MARGIN DROPDOWN (NEW)
      ============================== */}
      <div>
        <label className="text-sm text-gray-400">Margin Type</label>

        <select
          value={inputs.leverage}
          onChange={(e) =>
            actions.updateInput("leverage", Number(e.target.value))
          }
          className="w-full mt-1 p-2 rounded bg-gray-700"
        >
          <option value={1}>Equity (1x)</option>
          <option value={2}>Intraday (2x)</option>
          <option value={3}>Intraday (3x)</option>
          <option value={4}>Intraday (4x)</option>
          <option value={5}>Intraday (5x)</option>
          <option value={10}>Intraday (10x)</option>
        </select>
      </div>

      {/* ==============================
          MODE SWITCH
      ============================== */}
      <div>
        <label className="text-sm text-gray-400">Risk Mode</label>

        <div className="grid grid-cols-3 gap-2 mt-2">
          {["riskPercent", "riskAmount", "qty"].map((m) => (
            <button
              key={m}
              onClick={() => actions.updateInput("mode", m)}
              className={`py-2 rounded text-sm transition ${
                inputs.mode === m
                  ? "bg-blue-600"
                  : "bg-gray-700 hover:bg-gray-600"
              }`}
            >
              {m === "riskPercent" && "Risk %"}
              {m === "riskAmount" && "Risk ₹"}
              {m === "qty" && "Quantity"}
            </button>
          ))}
        </div>
      </div>

      {/* ==============================
          DYNAMIC INPUT
      ============================== */}
      {inputs.mode === "riskPercent" && (
        <Input
          label="Risk %"
          value={inputs.riskPercent}
          onChange={(v) => actions.updateInput("riskPercent", v)}
          min={0}
          max={10}
          step="0.1"
          prefix="%"
        />
      )}

      {inputs.mode === "riskAmount" && (
        <Input
          label="Risk Amount"
          value={inputs.riskAmount}
          onChange={(v) => actions.updateInput("riskAmount", v)}
          min={0}
          prefix="₹"
        />
      )}

      {inputs.mode === "qty" && (
        <Input
          label="Quantity"
          value={inputs.qty}
          onChange={(v) => actions.updateInput("qty", v)}
          min={0}
        />
      )}

      {/* ==============================
          STRATEGY INPUTS
      ============================== */}
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Risk Reward (RR)"
          value={inputs.rr}
          onChange={(v) => actions.updateInput("rr", v)}
          min={1}
          step="0.1"
        />

        <Input
          label="Win Rate"
          value={inputs.winRate || 50}
          onChange={(v) => actions.updateInput("winRate", v)}
          min={0}
          max={100}
          step="1"
          prefix="%"
        />
      </div>
    </div>
  );
}
