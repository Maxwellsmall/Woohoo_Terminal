import { useSelectedToken } from "../../app/TokenContext";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2,
});

export default function AnalyticsPanel() {
  const { selectedToken } = useSelectedToken();

  const metrics = selectedToken
    ? [
      ["Market cap", selectedToken.metrics.marketCapUsd],
      ["FDV", selectedToken.metrics.fdvUsd],
      ["Liquidity", selectedToken.metrics.liquidityUsd],
      ["24h volume", selectedToken.metrics.volume24hUsd],
    ] as const
    : [];

  return (
    <div className="analytics-content">
      <div className="analytics-title">
        <h2>Pair analytics</h2>
      </div>

      {selectedToken ? (
        <dl className="analytics-grid">
          {metrics.map(([label, value]) => (
            <div className="analytics-metric" key={label}>
              <dt>{label}</dt>
              <dd>{value === null ? "Unavailable" : currency.format(value)}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="analytics-empty" role="status">
          Pair analytics will appear when valid market data is available.
        </p>
      )}
    </div>
  );
}
