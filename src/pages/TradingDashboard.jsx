import { useTrading } from "../context/TradingContext";
import TradeForm from "../components/TradeForm";
import MetricsPanel from "../components/MetricsPanel";
import EquityChart from "../components/EquityChart";

// ==============================
// DASHBOARD
// ==============================

export default function TradingDashboard() {
  const { actions } = useTrading();

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* ==============================
          HEADER
      ============================== */}
      <header className="border-b border-gray-800 px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold">Pro Trading Calculator</h1>
          <p className="text-xs text-gray-400">
            Position Sizing • Risk Management • Equity Tracking
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={actions.reset}
            className="px-3 py-2 text-sm bg-red-600 hover:bg-red-700 rounded"
          >
            Reset
          </button>
        </div>
      </header>

      {/* ==============================
          MAIN GRID
      ============================== */}
      <div className="p-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT PANEL (FORM) */}
        <div className="lg:col-span-1">
          <TradeForm />
        </div>

        {/* RIGHT PANEL (METRICS + CHART) */}
        <div className="lg:col-span-2 space-y-6">
          <MetricsPanel />

          <div>
            <EquityChart />
          </div>
        </div>
      </div>
    </div>
  );
}
