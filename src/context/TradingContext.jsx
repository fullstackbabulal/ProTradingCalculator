import { createContext, useContext, useEffect, useReducer } from "react";

// ==============================
// CONSTANTS
// ==============================

const STORAGE_KEY = "trading-data-v3";

// ==============================
// INITIAL STATE
// ==============================

const initialState = {
  inputs: {
    entry: 100,
    sl: 95,
    capital: 10000,

    // 🔥 NEW: MARGIN TYPE
    leverage: 1, // equity | intraday | fo

    riskPercent: 1,
    riskAmount: 100,
    qty: 0,
    rr: 2,
    mode: "riskPercent",
    winRate: 50,
  },

  trade: {
    target: 0,
  },

  history: {
    journal: [],
    equity: [{ trade: 0, equity: 10000 }],
  },
};

// ==============================
// SAFE LOAD
// ==============================

const loadState = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialState;
  } catch {
    return initialState;
  }
};

// ==============================
// REDUCER
// ==============================

const reducer = (state, action) => {
  switch (action.type) {
    case "UPDATE_INPUT":
      return {
        ...state,
        inputs: {
          ...state.inputs,
          [action.field]: action.value,
        },
      };

    case "SET_TARGET":
      return {
        ...state,
        trade: {
          ...state.trade,
          target: action.value,
        },
      };

    case "ADD_TRADE":
      return {
        ...state,
        inputs: {
          ...state.inputs,
          capital: action.payload.newCapital,
        },
        history: {
          journal: [action.payload.trade, ...state.history.journal],
          equity: [
            ...state.history.equity,
            {
              trade: state.history.equity.length,
              equity: action.payload.newCapital,
            },
          ],
        },
      };

    case "RESET":
      return initialState;

    default:
      return state;
  }
};

// ==============================
// CONTEXT
// ==============================

const TradingContext = createContext();

export const useTrading = () => useContext(TradingContext);

// ==============================
// PROVIDER
// ==============================

export const TradingProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState, loadState);

  // Persist
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // ==============================
  // ACTIONS
  // ==============================

  const updateInput = (field, value) => {
    dispatch({ type: "UPDATE_INPUT", field, value });
  };

  const setTarget = (value) => {
    dispatch({ type: "SET_TARGET", value });
  };

  const addTrade = (tradeData) => {
    dispatch({ type: "ADD_TRADE", payload: tradeData });
  };

  const reset = () => {
    dispatch({ type: "RESET" });
  };

  return (
    <TradingContext.Provider
      value={{
        state,
        actions: {
          updateInput,
          setTarget,
          addTrade,
          reset,
        },
      }}
    >
      {children}
    </TradingContext.Provider>
  );
};
