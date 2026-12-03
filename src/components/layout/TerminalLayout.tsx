import type { ReactNode } from "react";

type TerminalLayoutProps = {
  header: ReactNode;
  market: ReactNode;
  intelligence: ReactNode;
  analytics: ReactNode;
};

export default function TerminalLayout({ header, market, intelligence, analytics }: TerminalLayoutProps) {
  return (
    <div className="terminal-shell">
      {header}
      <main className="terminal-grid">
        <section className="terminal-panel market-panel" aria-label="Market chart and trades">{market}</section>
        <section className="terminal-panel analytics-panel" aria-label="Pair analytics">{analytics}</section>
        <div className="terminal-panel intelligence-panel">{intelligence}</div>
      </main>
    </div>
  );
}
