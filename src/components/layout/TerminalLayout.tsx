import { Outlet } from "react-router-dom";
import TerminalHeader from "./TerminalHeader";

export default function TerminalLayout() {
  return (
    <div className="terminal-shell">
      <TerminalHeader />
      <main>
        <Outlet />
      </main>
    </div>
  );
}