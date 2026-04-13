// ==============================
// CHARGES ENGINE (PRO LEVEL v2)
// INDIA BROKER MODEL (Dhan/Zerodha style)
// ==============================

export const calculateCharges = ({
  buyValue = 0,
  sellValue = 0,
  segment = "intraday", // intraday | delivery
}) => {
  // ==============================
  // VALIDATION
  // ==============================

  if (!isValidNumber(buyValue) || !isValidNumber(sellValue)) {
    return 0;
  }

  const turnover = buyValue + sellValue;

  // ==============================
  // BROKERAGE
  // ==============================

  const brokerage =
    segment === "delivery" ? 0 : Math.min(20, turnover * 0.0003); // ₹20 or 0.03%

  // ==============================
  // TRANSACTION CHARGES (NSE)
  // ==============================

  const transaction = turnover * 0.000030699;

  // ==============================
  // SEBI CHARGES
  // ==============================

  const sebi = turnover * 0.000001;

  // ==============================
  // STT (SECURITIES TRANSACTION TAX)
  // ==============================

  let stt = 0;

  if (segment === "intraday") {
    // Only on SELL side
    stt = sellValue * 0.00025;
  } else if (segment === "delivery") {
    // On both BUY + SELL
    stt = turnover * 0.001;
  }

  // ==============================
  // STAMP DUTY (BUY SIDE ONLY)
  // ==============================

  const stamp =
    segment === "intraday" ? buyValue * 0.00003 : buyValue * 0.00015;

  // ==============================
  // GST (18% on brokerage + transaction + sebi)
  // ==============================

  const gstBase = brokerage + transaction + sebi;
  const gst = gstBase * 0.18;

  // ==============================
  // TOTAL CHARGES
  // ==============================

  const total = brokerage + transaction + sebi + stt + stamp + gst;

  return round(total, 2);
};

// ==============================
// HELPERS
// ==============================

const isValidNumber = (val) => typeof val === "number" && !isNaN(val);

const round = (num, decimals = 2) => Number(num.toFixed(decimals));
