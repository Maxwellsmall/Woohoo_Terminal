import MarketChart from "../features/market-chart/MarketChart";

export default function Chart() {
  return (
    <div className="page">
      <section className="terminal-panel" aria-label="Market chart and trades">
        <MarketChart />
      </section>
    </div>
  );
}