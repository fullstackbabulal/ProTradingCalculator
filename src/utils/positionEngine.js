// ==============================
// POSITION ENGINE (PRO LEVEL v5 - MARGIN AWARE)
// ==============================

import { calculateCharges } from "./chargesEngine";

// ==============================
// MARGIN MAP (CORE)
// ==============================

const marginMap = {
  equity: 1,
  intraday: 5,
  fo: 10,
};

// ==============================
// MAIN FUNCTION
// ==============================

export const calculatePosition = ({
  capital,
  entry,
  sl,
  leverage = 1, // ✅ ONLY THIS
  target,
  rr = 2,
  winRate = 50,
  riskPercent = 1,
  riskAmount = 0,
  qty = 0,
  mode = "riskPercent",
  precision = 0,
}) => {
  // ==============================
  // VALIDATION
  // ==============================

  if (!isValidNumber(capital) || capital <= 0)
    return invalid("Invalid capital");

  if (!isValidNumber(entry) || entry <= 0)
    return invalid("Invalid entry price");

  if (!isValidNumber(sl) || sl <= 0) return invalid("Invalid stop loss");

  if (entry === sl) return invalid("Entry and SL cannot be same");

  // ==============================
  // LEVERAGE SYSTEM
  // ==============================

  const effectiveCapital = capital * leverage;

  // ==============================
  // TRADE TYPE
  // ==============================

  const isLong = entry > sl;
  const isShort = entry < sl;

  if (!isLong && !isShort) return invalid("Invalid trade structure");

  // ==============================
  // TARGET CALCULATION
  // ==============================

  const computedTarget = isLong
    ? entry + (entry - sl) * rr
    : entry - (sl - entry) * rr;

  const finalTarget =
    isValidNumber(target) && target > 0 ? target : computedTarget;

  // ==============================
  // POSITION SIZE (CRITICAL LOGIC)
  // ==============================

  const riskPerUnit = Math.abs(entry - sl);

  let calculatedQty = 0;

  switch (mode) {
    case "riskPercent":
      calculatedQty = (capital * riskPercent) / 100 / riskPerUnit;
      break;

    case "riskAmount":
      calculatedQty = riskAmount / riskPerUnit;
      break;

    case "qty":
      calculatedQty = qty;
      break;

    default:
      calculatedQty = 0;
  }

  // 🔥 MARGIN LIMIT
  const maxQtyByMargin = effectiveCapital / entry;

  // 🔥 FINAL QTY (INSTITUTIONAL LOGIC)
  let finalQty = Math.min(calculatedQty, maxQtyByMargin);

  finalQty =
    precision === 0 ? Math.floor(finalQty) : round(finalQty, precision);

  // ==============================
  // CORE METRICS
  // ==============================

  const finalRisk = finalQty * riskPerUnit;
  const finalRiskPercent = (finalRisk / capital) * 100;

  const exposure = finalQty * entry;
  const exposurePercent = (exposure / capital) * 100;

  // ==============================
  // REAL PnL (WITH CHARGES)
  // ==============================

  const buyValue = entry * finalQty;
  const sellValue = finalTarget * finalQty;

  const grossProfit = Math.abs(sellValue - buyValue);

  const charges = calculateCharges({
    buyValue,
    sellValue,
    segment: leverage === 1 ? "delivery" : "intraday",
  });

  const netProfit = grossProfit - charges;

  const rrRatio = finalRisk > 0 ? netProfit / finalRisk : 0;

  // ==============================
  // MULTI TARGET
  // ==============================

  const targets = [
    finalTarget,
    isLong ? entry + (entry - sl) * rr * 1.5 : entry - (sl - entry) * rr * 1.5,
    isLong ? entry + (entry - sl) * rr * 2 : entry - (sl - entry) * rr * 2,
  ].map((t) => round(t, 2));

  const targetProfits = targets.map((t) => {
    if (!isValidNumber(t) || finalQty === 0) return 0;

    const sell = t * finalQty;
    const gross = Math.abs(sell - buyValue);

    const ch = calculateCharges({
      buyValue,
      sellValue: sell,
      segment: leverage === 1 ? "delivery" : "intraday",
    });

    return round(gross - ch, 2);
  });

  // ==============================
  // EXPECTANCY
  // ==============================

  const safeWinRate = isValidNumber(winRate) ? winRate : 50;

  const expectancy = (safeWinRate / 100) * rrRatio - (1 - safeWinRate / 100);

  const expectedProfit = round(expectancy * finalRisk, 2);

  // ==============================
  // BREAK-EVEN
  // ==============================

  const breakevenRR = finalRisk > 0 ? (finalRisk + charges) / finalRisk : 0;

  // ==============================
  // SIMULATION
  // ==============================

  const simulation = simulateTrades({
    capital,
    riskPerTrade: finalRisk,
    rr: rrRatio,
    winRate: safeWinRate,
  });

  // ==============================
  // RISK OF RUIN
  // ==============================

  const ruin = calculateRiskOfRuin(safeWinRate, rrRatio, finalRiskPercent);

  // ==============================
  // OUTPUT
  // ==============================

  return {
    valid: true,

    qty: finalQty,
    target: round(finalTarget, 2),

    riskAmount: round(finalRisk, 2),
    riskPercent: round(finalRiskPercent, 2),

    exposure: round(exposure, 2),
    exposurePercent: round(exposurePercent, 2),

    reward: round(netProfit, 2),
    grossProfit: round(grossProfit, 2),
    charges,

    rrRatio: round(rrRatio, 2),
    breakevenRR: round(breakevenRR, 2),

    tradeType: isLong ? "LONG" : "SHORT",

    targets,
    targetProfits,

    expectancy: round(expectancy, 2),
    expectedProfit,

    simulation,
    riskOfRuin: ruin,

    // 🔥 NEW OUTPUTS
    leverage,
    effectiveCapital: round(effectiveCapital, 2),
  };
};

// ==============================
// SIMULATION
// ==============================

const simulateTrades = ({
  capital,
  riskPerTrade,
  rr,
  winRate,
  trades = 100,
}) => {
  let equity = capital;
  let peak = capital;
  let maxDrawdown = 0;

  for (let i = 0; i < trades; i++) {
    const isWin = Math.random() < winRate / 100;

    const pnl = isWin ? riskPerTrade * rr : -riskPerTrade;

    equity += pnl;

    if (equity > peak) peak = equity;

    const dd = ((peak - equity) / peak) * 100;
    if (dd > maxDrawdown) maxDrawdown = dd;
  }

  return {
    finalCapital: round(equity, 2),
    maxDrawdown: round(maxDrawdown, 2),
  };
};

// ==============================
// RISK OF RUIN
// ==============================

const calculateRiskOfRuin = (winRate, rr, riskPercent) => {
  const p = winRate / 100;
  const q = 1 - p;

  if (p <= 0 || p >= 1) return 0;

  const edge = p * rr - q;

  if (edge <= 0) return 100;

  const riskFraction = riskPercent / 100;

  const ruin = Math.pow(q / p, 1 / riskFraction);

  return Math.min(100, round(ruin * 100, 2));
};

// ==============================
// HELPERS
// ==============================

const isValidNumber = (val) => typeof val === "number" && !isNaN(val);

const round = (num, decimals = 2) => Number(num.toFixed(decimals));

// ==============================
// ERROR HANDLER
// ==============================

const invalid = (reason) => ({
  valid: false,
  error: reason,

  qty: 0,
  target: 0,

  riskAmount: 0,
  riskPercent: 0,

  exposure: 0,
  exposurePercent: 0,

  reward: 0,
  rrRatio: 0,

  targets: [0, 0, 0],
  targetProfits: [0, 0, 0],

  expectancy: 0,
  expectedProfit: 0,

  simulation: { finalCapital: 0, maxDrawdown: 0 },
  riskOfRuin: 0,
});
