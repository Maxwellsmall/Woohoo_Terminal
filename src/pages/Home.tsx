import MarketChart from "../features/market-chart/MarketChart";
import TokenIntelligence from "../features/token-intelligence/TokenIntelligence";
import AnalyticsPanel from "../features/analytics/AnalyticsPanel";

export default function Home() {
  return (
    <div className="terminal-grid">
      <section className="terminal-panel market-panel" aria-label="Market chart and trades">
        <MarketChart />
      </section>
      <section className="terminal-panel analytics-panel" aria-label="Pair analytics">
        <AnalyticsPanel />
      </section>
      <div className="terminal-panel intelligence-panel">
        <TokenIntelligence />
      </div>
    </div>
  );
}