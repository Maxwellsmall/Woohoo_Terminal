import type { TokenMetrics as TokenMetricsType } from "../../types";

interface TokenMetricsProps {
  metrics: TokenMetricsType;
  quoteSymbol: string;
}

function formatCurrency(value: number | null, compact = true): string {
  if (value === null) return "Unavailable";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatPrice(value: number | null, currency: string): string {
  if (value === null) return "Unavailable";

  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumSignificantDigits: 7,
    }).format(value);
  }

  return `${new Intl.NumberFormat("en-US", {
    maximumSignificantDigits: 7,
  }).format(value)} ${currency}`;
}

export default function TokenMetrics({
  metrics,
  quoteSymbol,
}: TokenMetricsProps) {
  const marketValues = [
    { label: "Price USD", value: formatPrice(metrics.priceUsd, "USD") },
    {
      label: `Price ${quoteSymbol}`,
      value: formatPrice(metrics.priceNative, quoteSymbol),
    },
    { label: "Liquidity", value: formatCurrency(metrics.liquidityUsd) },
    { label: "FDV", value: formatCurrency(metrics.fdvUsd) },
    { label: "Market Cap", value: formatCurrency(metrics.marketCapUsd) },
    { label: "24H Volume", value: formatCurrency(metrics.volume24hUsd) },
  ];

  return (
    <section className="pt-3" aria-live="polite">
      <h3 className="token-market-heading">Market data</h3>

      <dl className="token-market-values">
        {marketValues.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
