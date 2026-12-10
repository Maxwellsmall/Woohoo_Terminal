import MarketTicker from "../ui/MarketTicker";
// import WalletButton from "../ui/WalletButton";
import Logo from "./Logo";
import SiteNav from "./SiteNavbar";

export default function TerminalHeader() {
  return (
    <header className="terminal-header">
      <div className="terminal-header-main">
        <div className="terminal-brand">
          <Logo />
        </div>

        <SiteNav />

        <div className="terminal-header-ticker">
          <MarketTicker />
        </div>
        {/* When the wallet button comes back, add:
            <div className="terminal-header-actions"><WalletButton /></div> */}
      </div>
    </header>
  );
}