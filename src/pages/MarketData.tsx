import { useSelectedToken } from "../app/TokenContext";
import TokenMetrics from "../features/token-intelligence/TokenMetrics";

export default function MarketData() {
  const { selectedToken, isLoading } = useSelectedToken();

  return (
    <div className="page">
      <div className="terminal-panel page-narrow page-card">
        {isLoading ? (
          <p className="analytics-empty">Loading market data…</p>
        ) : !selectedToken ? (
          <p className="analytics-empty">No market data available.</p>
        ) : (
          <TokenMetrics
            key={selectedToken.id}
            metrics={selectedToken.metrics}
            quoteSymbol={selectedToken.quoteSymbol ?? "USD"}
          />
        )}
      </div>
    </div>
  );
}