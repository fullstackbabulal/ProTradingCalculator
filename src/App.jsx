import { TradingProvider } from "./context/TradingContext";
import TradingDashboard from "./pages/TradingDashboard";

function App() {
  return (
    <TradingProvider>
      <TradingDashboard />
    </TradingProvider>
  );
}

export default App;
