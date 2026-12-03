import { usePreferences } from "../../app/PreferencesContext";
import { useSelectedToken } from "../../app/TokenContext";
import PanelHeading from "../../components/layout/PanelHeading";
import DexScreenerEmbed from "./DexScreenerEmbed";

const usdPrice = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumSignificantDigits: 7,
});
const updateTime = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
});

export default function MarketChart() {
  const { selectedToken, snapshotFetchedAt, isLoading, isRefreshing, error, refreshTokens } = useSelectedToken();
  const { resolvedTheme } = usePreferences();
  const pairName = selectedToken ? `${selectedToken.symbol}/${selectedToken.quoteSymbol ?? "USD"}` : "Market chart";
  const price = selectedToken?.metrics.priceUsd;
  const change = selectedToken?.metrics.priceChange24h;

  return (
    <div className="market-content">
      <PanelHeading
        title={pairName}
        description={selectedToken?.symbol}
        compact
        action={selectedToken && (
          <div className="chart-snapshot">
            <div className="chart-change">
              {price == null ? "Price unavailable" : usdPrice.format(price)}
              {change != null && <b className={change >= 0 ? "positive" : "negative"}>
                {change >= 0 ? "+" : ""}{change.toFixed(2)}% 24h
              </b>}
            </div>
            <div className="market-source">
              <span>DexScreener Live</span>
              {snapshotFetchedAt === null ? <span>{error ? "Awaiting update" : "Connecting…"}</span> : (
                <time dateTime={new Date(snapshotFetchedAt).toISOString()}>{updateTime.format(snapshotFetchedAt)}</time>
              )}
              {error && snapshotFetchedAt !== null && <span className="market-stale">Stale</span>}
            </div>
          </div>
        )}
      />

      {error && (
        <div className="market-controls market-api-error">
          <p role="alert">{error}{snapshotFetchedAt !== null && " Showing the last successful update."}</p>
          <button type="button" aria-disabled={isRefreshing} onClick={() => void refreshTokens()}>
            {isRefreshing ? "Retrying…" : "Retry market data"}
          </button>
        </div>
      )}

      {selectedToken?.pairAddress ? (
        <DexScreenerEmbed
          key={`${selectedToken.id}:${resolvedTheme}`}
          chainId={selectedToken.network}
          pairAddress={selectedToken.pairAddress}
          pairName={pairName}
          theme={resolvedTheme}
        />
      ) : (
        <div className="market-embed-stage">
          <p className="market-embed-message" role="status">{isLoading ? "Finding trading pairs on DexScreener…" : "Chart and trades unavailable"}</p>
        </div>
      )}
    </div>
  );
}
