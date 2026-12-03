import { Component, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ExternalLink, RefreshCw } from "lucide-react";
import type { ResolvedTheme } from "../../app/PreferencesContext";
import { dexScreenerPairUrl } from "../../services/token.service";

const LOAD_TIMEOUT_MS = 15_000;
type LoadStatus = "loading" | "ready" | "slow" | "failed";

function embedSource(pairUrl: string, theme: ResolvedTheme) {
  const url = new URL(pairUrl);
  url.search = new URLSearchParams({
    embed: "1",
    loadChartSettings: "0",
    trades: "1",
    tabs: "0",
    info: "0",
    chartLeftToolbar: "0",
    chartTheme: theme,
    theme,
    chartStyle: "1",
    chartType: "usd",
    interval: "15",
  }).toString();
  return url.href;
}

class EmbedErrorBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function EmbedFrame({ source, title, status, onStatus }: {
  source: string;
  title: string;
  status: LoadStatus;
  onStatus: (status: LoadStatus) => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);

  useLayoutEffect(() => {
    const element = frame.current;
    if (!element) return;
    const onError = () => onStatus("failed");
    element.addEventListener("error", onError);
    return () => element.removeEventListener("error", onError);
  }, [onStatus]);

  useEffect(() => {
    if (status !== "loading") return;
    const timeout = window.setTimeout(() => onStatus("slow"), LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timeout);
  }, [onStatus, status]);

  if (status === "failed") return null;

  return (
    <iframe
      ref={frame}
      className="market-embed-frame"
      title={title}
      src={source}
      allowFullScreen
      aria-hidden={status === "loading"}
      tabIndex={status === "loading" ? -1 : 0}
      onLoad={() => onStatus("ready")}
    />
  );
}

export default function DexScreenerEmbed({ chainId, pairAddress, pairName, theme }: {
  chainId: string;
  pairAddress: string;
  pairName: string;
  theme: ResolvedTheme;
}) {
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [attempt, setAttempt] = useState(0);
  const pairUrl = dexScreenerPairUrl(chainId, pairAddress);

  return (
    <div className="market-embed">
      <div className="market-controls">
        <span>Chart and trades</span>
        <button
          type="button"
          aria-disabled={status === "loading"}
          onClick={() => {
            if (status === "loading") return;
            setStatus("loading");
            setAttempt((current) => current + 1);
          }}
        >
          <RefreshCw size={14} aria-hidden="true" />
          Reload
        </button>
        <a href={pairUrl} target="_blank" rel="noopener noreferrer">
          Open on DexScreener <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>
      {status === "loading" && <p className="market-embed-notice" role="status">Loading chart and trades…</p>}
      {status === "slow" && (
        <p className="market-embed-notice" role="status">
          DexScreener is taking longer to load. You can retry the embed or open the pair on DexScreener.
        </p>
      )}
      <div className="market-embed-stage" data-status={status}>
        {status === "loading" && <div className="market-embed-loading" aria-hidden="true" />}
        <EmbedErrorBoundary key={attempt} onError={() => setStatus("failed")}>
          <EmbedFrame
            source={embedSource(pairUrl, theme)}
            title={`DexScreener chart and trades for ${pairName}`}
            status={status}
            onStatus={setStatus}
          />
        </EmbedErrorBoundary>
        {status === "failed" && (
          <p className="market-embed-message" role="alert">
            DexScreener’s chart and trades are unavailable. Retry the embed or open the pair on DexScreener.
          </p>
        )}
      </div>
    </div>
  );
}
