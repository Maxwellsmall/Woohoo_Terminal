import TokenIntelligence from "../features/token-intelligence/TokenIntelligence";

export default function Token() {
  return (
    <div className="page">
      <div className="terminal-panel page-narrow">
        <TokenIntelligence showMetrics={false} />
      </div>
    </div>
  );
}