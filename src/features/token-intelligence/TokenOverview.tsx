import { useEffect, useState } from "react";
import { CheckCircle2, Copy, ExternalLink, X } from "lucide-react";
import type { Token } from "../../types";

interface TokenOverviewProps {
  token: Token;
}

interface CopyToast {
  status: "success" | "error";
  message: string;
}

function formatAmount(value: number | null): string {
  if (value === null) return "Unavailable";

  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 3,
  }).format(value);
}

const statCard =
  "rounded-xl border border-[color:var(--market-divider)] bg-[color:var(--market-surface)] p-2.5";
const statLabel =
  "block text-[10px] font-medium uppercase tracking-wide text-[color:var(--market-muted)]";
const statValue =
  "mt-1 block text-[11px] font-semibold text-[color:var(--market-value)]";

export default function TokenOverview({ token }: TokenOverviewProps) {
  const [failedLogo, setFailedLogo] = useState<string | null>(null);
  const [copyToast, setCopyToast] = useState<CopyToast | null>(null);

  useEffect(() => {
    if (!copyToast) return;

    const timeoutId = window.setTimeout(() => setCopyToast(null), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [copyToast]);

  const copyAddress = async (address: string | null | undefined) => {
    if (!address) return;

    try {
      await navigator.clipboard.writeText(address);
      setCopyToast({
        status: "success",
        message: "Address copied to clipboard!",
      });
    } catch (error) {
      console.error("Unable to copy address", error);
      setCopyToast({
        status: "error",
        message: "Unable to copy address to clipboard.",
      });
    }
  };

  const addressRows = [
    { label: "Pair", address: token.pairAddress },
    { label: token.symbol, address: token.contractAddress },
    { label: token.quoteSymbol ?? "Quote", address: token.quoteContractAddress },
  ];
  const links = [...(token.websites ?? []), ...(token.socials ?? [])];

  return (
    <section className="border-b border-[color:var(--market-divider)] pb-3">
      <div className="mb-3 flex items-center gap-2">
        {token.logoUrl && token.logoUrl !== failedLogo ? (
          <img
            src={token.logoUrl}
            alt={`${token.symbol} logo`}
            className="h-9 w-9 rounded-full object-cover"
            referrerPolicy="no-referrer"
            onError={(event) => setFailedLogo(event.currentTarget.src)}
          />
        ) : (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[color:var(--primary-soft)] text-sm font-bold text-[color:var(--primary)]">
            {token.symbol.slice(0, 2)}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold text-[color:var(--market-value)]">
            {token.name}
          </h2>
          <p className="truncate text-xs text-[color:var(--market-muted)]">
            {token.symbol}/
            {token.quoteSymbol ?? "Unavailable"}
          </p>
        </div>
        {token.pairUrl && (
          <a
            href={token.pairUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open market pair"
            title="Open market pair"
            className="shrink-0 rounded-full p-1.5 text-[color:var(--primary)] transition hover:bg-[color:var(--primary-soft)]"
          >
            <ExternalLink size={14} />
          </a>
        )}
      </div>

      {links.length > 0 && (
        <ul className="token-info-links" aria-label="Token websites and socials">
          {links.map((link, index) => (
            <li key={`${link.label}:${index}`}>
              {link.url ? (
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.label} <ExternalLink size={12} aria-hidden="true" />
                </a>
              ) : <span>{link.label} {"handle" in link ? link.handle : null}</span>}
            </li>
          ))}
        </ul>
      )}

      <div className="mb-3 grid grid-cols-2 gap-2">
        <div className={statCard}>
          <span className={statLabel}>Pair created</span>
          <strong className={statValue}>
            {token.pairCreatedAt == null
              ? "Unavailable"
              : new Date(token.pairCreatedAt).toLocaleString()}
          </strong>
        </div>
        <div className={statCard}>
          <span className={statLabel}>Liquidity</span>
          <strong className={statValue}>
            {token.metrics.liquidityUsd == null
              ? "Unavailable"
              : new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                  notation: "compact",
                  maximumFractionDigits: 2,
                }).format(token.metrics.liquidityUsd)}
          </strong>
        </div>
        <div className={statCard}>
          <span className={`${statLabel} truncate`}>Pooled {token.symbol}</span>
          <strong className={`${statValue} truncate`}>
            {formatAmount(token.metrics.pooledBase)}
          </strong>
        </div>
        <div className={statCard}>
          <span className={`${statLabel} truncate`}>
            Pooled {token.quoteSymbol ?? "quote"}
          </span>
          <strong className={`${statValue} truncate`}>
            {formatAmount(token.metrics.pooledQuote)}
          </strong>
        </div>
      </div>

      <div className="space-y-1.5">
        {addressRows.map(({ label, address }) => (
          <div
            className="flex min-w-0 items-center gap-2 rounded-lg bg-[color:var(--market-surface)] px-2.5 py-2"
            key={label}
          >
            <span className="w-10 shrink-0 text-[10px] font-medium text-[color:var(--market-muted)]">
              {label}
            </span>
            <span
              className="min-w-0 flex-1 truncate font-mono text-[10px] text-[color:var(--market-value)]"
              title={address ?? undefined}
            >
              {address ?? "Unavailable"}
            </span>
            <button
              type="button"
              onClick={() => void copyAddress(address)}
              disabled={!address}
              aria-label={`Copy ${label} address`}
              title={`Copy ${label} address`}
              className="shrink-0 rounded-full p-1 text-[color:var(--market-muted)] transition hover:bg-[color:var(--primary-soft)] hover:text-[color:var(--primary)] disabled:opacity-40"
            >
              <Copy size={12} />
            </button>
          </div>
        ))}
      </div>

      {copyToast && (
        <div
          role={copyToast.status === "success" ? "status" : "alert"}
          aria-live={copyToast.status === "success" ? "polite" : "assertive"}
          className={`fixed bottom-4 right-4 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-xl px-4 py-3 text-sm shadow-lg ${
            copyToast.status === "success"
              ? "bg-green-200 text-gray-900"
              : "bg-red-200 text-red-950"
          }`}
        >
          {copyToast.status === "success" ? (
            <CheckCircle2 size={16} aria-hidden="true" />
          ) : (
            <X size={16} aria-hidden="true" />
          )}
          <span>{copyToast.message}</span>
          <button
            type="button"
            aria-label="Close notification"
            onClick={() => setCopyToast(null)}
            className="ml-2 rounded p-1 transition hover:bg-black/10"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}