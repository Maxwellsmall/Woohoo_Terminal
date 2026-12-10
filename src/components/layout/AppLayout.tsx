// src/components/layout/AppLayout.tsx
import { Outlet } from "react-router-dom";
import Header from "./TerminalHeader";

export default function AppLayout() {
  return (
    <div className="terminal-shell">
      <Header />
      <main className="page"><Outlet /></main>
    </div>
  );
}