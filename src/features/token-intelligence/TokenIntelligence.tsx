import { RefreshCw } from "lucide-react";

import { useSelectedToken } from "../../app/TokenContext";

import TokenOverview from "./TokenOverview";
import TokenMetrics from "./TokenMetrics";

const card =
  "rounded-2xl border border-[color:var(--market-divider)] bg-[color:var(--terminal-panel)] p-5";

export default function TokenIntelligence({ showMetrics = true }: { showMetrics?: boolean }) {
    const {
    selectedToken,
    isLoading,
    isRefreshing,
    error,
    refreshTokens,
  } = useSelectedToken();
  
  if (isLoading) {
    return (
      <aside role="status" className={card}>
        <p className="text-sm text-[color:var(--market-muted)]">
          Loading DexScreener information…
        </p>
      </aside>
    );
  }

  if (error && !selectedToken) {
    return (
      <aside className={card}>
        <h2 className="text-sm font-semibold text-[color:var(--market-value)]">
          Token Intelligence
        </h2>
        <p className="mt-4 text-sm text-[color:var(--market-muted)]">
          Pair details are unavailable. Retry loading the trading pair in the chart.
        </p>
      </aside>
    );
  }

  if (!selectedToken) {
    return (
      <aside className={card}>
        <p className="text-sm text-[color:var(--market-muted)]">
          No token information available.
        </p>
      </aside>
    );
  }

  return (
    <aside className={`h-full ${card}`}>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-base font-semibold text-[color:var(--market-value)]">
          Token Intelligence
        </h2>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void refreshTokens()}
            aria-label="Refresh token information"
            title="Refresh token information"
            disabled={isRefreshing}
            className={`rounded-full p-1.5 text-[color:var(--market-muted)] transition hover:bg-[color:var(--primary-soft)] hover:text-[color:var(--primary)] disabled:opacity-50 ${isRefreshing ? "animate-spin" : ""}`}
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      <TokenOverview token={selectedToken} />

      
      {showMetrics && (
        <TokenMetrics
          key={selectedToken.id}
          metrics={selectedToken.metrics}
          quoteSymbol={selectedToken.quoteSymbol ?? "USD"}
        />
      )}
      
    </aside>
  );
}