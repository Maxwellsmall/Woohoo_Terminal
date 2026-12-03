import { RefreshCw } from "lucide-react";

import { useSelectedToken } from "../../app/TokenContext";

import TokenOverview from "./TokenOverview";
import TokenMetrics from "./TokenMetrics";

export default function TokenIntelligence() {
  const {
    selectedToken,
    isLoading,
    isRefreshing,
    error,
    refreshTokens,
  } = useSelectedToken();

  if (isLoading) {
    return (
      <aside
        role="status"
        className="rounded-xl border border-white/10 bg-[#101513] p-5"
      >
        <p className="text-sm text-gray-400">
          Loading DexScreener information…
        </p>
      </aside>
    );
  }

  if (error && !selectedToken) {
    return (
      <aside className="rounded-xl border border-white/10 bg-[#101513] p-5">
        <h2 className="text-sm font-semibold text-white">Token Intelligence</h2>
        <p className="mt-4 text-sm text-gray-400">
          Pair details are unavailable. Retry loading the trading pair in the chart.
        </p>
      </aside>
    );
  }

  if (!selectedToken) {
    return (
      <aside className="rounded-xl border border-white/10 bg-[#101513] p-5">
        <p className="text-sm text-gray-400">No token information available.</p>
      </aside>
    );
  }

  return (
    <aside className="h-full rounded-xl border border-white/10 bg-[#101513] p-5">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-base font-semibold text-white">
          Token Intelligence
        </h2>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void refreshTokens()}
            aria-label="Refresh token information"
            title="Refresh token information"
            disabled={isRefreshing}
            className={`text-gray-400 transition hover:text-emerald-400 disabled:opacity-50 ${isRefreshing ? "animate-spin" : ""}`}
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      <TokenOverview token={selectedToken} />

      <TokenMetrics
        key={selectedToken.id}
        metrics={selectedToken.metrics}
        quoteSymbol={selectedToken.quoteSymbol ?? "USD"}
      />
    </aside>
  );
}
