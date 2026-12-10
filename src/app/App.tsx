import { Routes, Route } from "react-router-dom";
import TerminalLayout from "../components/layout/TerminalLayout";
import Home from "../pages/Home";
import Chart from "../pages/Chart";
import Token from "../pages/Token";
import MarketData from "../pages/MarketData";
import PairAnalytics from "../pages/PairAnalytics";
import Settings from "../pages/Settings";

export default function App() {
  return (
    <Routes>
      <Route element={<TerminalLayout />}>
        <Route index element={<Home />} />
        <Route path="chart" element={<Chart />} />
        <Route path="token" element={<Token />} />
        <Route path="market" element={<MarketData />} />
        <Route path="pair-analytics" element={<PairAnalytics />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}