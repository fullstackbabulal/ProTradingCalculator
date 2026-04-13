import { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function ProTradingSystem() {
  // CORE INPUTS
  const [entry, setEntry] = useState(100);
  const [sl, setSl] = useState(95);
  const [capital, setCapital] = useState(10000);

  // MODES: riskPercent | riskAmount | qty
  const [mode, setMode] = useState("riskPercent");

  const [riskPercent, setRiskPercent] = useState(1);
  const [riskAmount, setRiskAmount] = useState(100);
  const [qty, setQty] = useState(0);

  const [rr, setRR] = useState(2);
  const [target, setTarget] = useState(0);

  const [winRate, setWinRate] = useState(50);

  const [journal, setJournal] = useState([]);
  const [equity, setEquity] = useState([{ trade: 0, equity: capital }]);

  // ==============================
  // CALCULATION ENGINE
  // ==============================
  useEffect(() => {
    const riskPerShare = Math.abs(entry - sl);
    if (!riskPerShare) return;

    let newQty = qty;
    let newRiskAmount = riskAmount;
    let newRiskPercent = riskPercent;

    if (mode === "riskPercent") {
      newRiskAmount = (capital * riskPercent) / 100;
      newQty = Math.floor(newRiskAmount / riskPerShare);
    }

    if (mode === "riskAmount") {
      newRiskPercent = (riskAmount / capital) * 100;
      newQty = Math.floor(riskAmount / riskPerShare);
    }

    if (mode === "qty") {
      newRiskAmount = qty * riskPerShare;
      newRiskPercent = (newRiskAmount / capital) * 100;
    }

    setQty(newQty);
    setRiskAmount(newRiskAmount);
    setRiskPercent(newRiskPercent);

    const newTarget = entry + (entry - sl) * rr;
    setTarget(newTarget);
  }, [entry, sl, capital, riskPercent, riskAmount, qty, mode, rr]);

  // ==============================
  // METRICS
  // ==============================
  const riskPerShare = Math.abs(entry - sl);
  const rewardPerShare = Math.abs(target - entry);

  const rewardAmount = rewardPerShare * qty;
  const exposure = entry * qty;
  const exposurePercent = (exposure / capital) * 100;

  const breakeven = 100 / (rr + 1);

  const expectancy = (winRate / 100) * rr - (1 - winRate / 100);

  const riskLevel =
    riskPercent > 2 ? "HIGH" : riskPercent > 1 ? "MEDIUM" : "SAFE";

  // ==============================
  // BROKERAGE
  // ==============================
  const calculateBrokerage = (tradeValue) => {
    const brokerage = Math.min(20, tradeValue * 0.0003);
    const transaction = tradeValue * 0.000030699;
    const gst = 0.18 * (brokerage + transaction);
    const sebi = tradeValue * 0.000001;
    const stamp = tradeValue * 0.00003;
    return brokerage + transaction + gst + sebi + stamp;
  };

  // ==============================
  // TRADE ACTION
  // ==============================
  const addTrade = (result) => {
    const tradeValue = entry * qty;
    const charges = calculateBrokerage(tradeValue);

    let pnl = result === "win" ? (target - entry) * qty : (sl - entry) * qty;

    const net = pnl - charges;
    const newCapital = capital + net;

    const trade = {
      entry,
      sl,
      target,
      qty,
      result,
      pnl: net,
      capital: newCapital,
      date: new Date().toLocaleString(),
    };

    setCapital(newCapital);
    setJournal([trade, ...journal]);
    setEquity((prev) => [...prev, { trade: prev.length, equity: newCapital }]);
  };

  const totalTrades = journal.length;
  const wins = journal.filter((t) => t.result === "win").length;
  const actualWinRate = totalTrades ? (wins / totalTrades) * 100 : 0;
  const totalPnL = journal.reduce((acc, t) => acc + t.pnl, 0);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-6">
        {/* TRADE SETUP */}
        <div className="bg-gray-800 p-6 rounded-xl space-y-4">
          <h2 className="text-xl font-bold">Smart Trade Setup</h2>

          <Input label="Entry Price" value={entry} onChange={setEntry} />
          <Input label="Stop Loss" value={sl} onChange={setSl} />
          <Input label="Capital" value={capital} onChange={setCapital} />

          {/* MODE SWITCH */}
          <div>
            <label className="label">Risk Mode</label>
            <div className="flex gap-2 mt-2">
              {["riskPercent", "riskAmount", "qty"].map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`px-3 py-2 rounded ${
                    mode === m ? "bg-blue-600" : "bg-gray-700"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {mode === "riskPercent" && (
            <Input
              label="Risk %"
              value={riskPercent}
              onChange={setRiskPercent}
            />
          )}

          {mode === "riskAmount" && (
            <Input label="Risk ₹" value={riskAmount} onChange={setRiskAmount} />
          )}

          {mode === "qty" && (
            <Input label="Quantity" value={qty} onChange={setQty} />
          )}

          <Input label="RR" value={rr} onChange={setRR} />
          <Input label="Win Rate %" value={winRate} onChange={setWinRate} />
        </div>

        {/* METRICS */}
        <div className="bg-gray-800 p-6 rounded-xl grid grid-cols-2 gap-3 text-sm">
          <Metric label="Qty" value={qty} />
          <Metric label="Target" value={target.toFixed(2)} />
          <Metric label="Risk ₹" value={riskAmount.toFixed(2)} />
          <Metric label="Reward ₹" value={rewardAmount.toFixed(2)} />
          <Metric label="Exposure %" value={exposurePercent.toFixed(2)} />
          <Metric label="BE %" value={breakeven.toFixed(2)} />
          <Metric label="Expectancy" value={expectancy.toFixed(2)} />
          <Metric label="Risk Level" value={riskLevel} />

          {exposurePercent > 50 && (
            <div className="col-span-2 text-red-400">
              ⚠️ Over Exposure (&gt;50%)
            </div>
          )}
        </div>

        {/* ACTIONS */}
        <div className="col-span-2 flex gap-3">
          <button onClick={() => addTrade("win")} className="btn-green">
            Win
          </button>
          <button onClick={() => addTrade("loss")} className="btn-red">
            Loss
          </button>
        </div>

        {/* EQUITY CURVE */}
        <div className="bg-gray-800 p-6 rounded-xl col-span-2">
          <h2 className="text-lg font-bold mb-3">Equity Curve</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={equity}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="trade" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="equity" stroke="#22c55e" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* STATS */}
        <div className="bg-gray-800 p-6 rounded-xl col-span-2 grid grid-cols-4 text-center">
          <Stat label="Trades" value={totalTrades} />
          <Stat label="Win %" value={actualWinRate.toFixed(2)} />
          <Stat label="PnL" value={totalPnL.toFixed(2)} />
          <Stat label="Capital" value={capital.toFixed(2)} />
        </div>
      </div>

      <style>{`
        .input { width:100%; padding:10px; border-radius:8px; background:#374151; }
        .label { font-size:12px; color:#9ca3af; }
        .btn-green { background:#16a34a; padding:10px; width:100%; border-radius:8px; }
        .btn-red { background:#dc2626; padding:10px; width:100%; border-radius:8px; }
      `}</style>
    </div>
  );
}

// ==============================
// SMALL COMPONENTS
// ==============================

function Input({ label, value, onChange }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        className="input mt-1"
      />
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="bg-gray-700 p-3 rounded">
      <p className="text-gray-400 text-xs">{label}</p>
      <p className="font-bold">{value}</p>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <p className="text-gray-400">{label}</p>
      <b>{value}</b>
    </div>
  );
}
