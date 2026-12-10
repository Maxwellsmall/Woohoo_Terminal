import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";

export const NAV_ITEMS = [
  { to: "/", label: "Home", end: true },
  { to: "/chart", label: "Chart" },
  { to: "/token", label: "Token Intelligence" },
  { to: "/market", label: "Market Data" },
  { to: "/pair-analytics", label: "Pair Analytics" },
  { to: "/settings", label: "Settings" },
];

export default function SiteNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="mobile-menu-toggle"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X size={18} /> : <Menu size={18} />}
      </button>

      <nav id="site-nav" aria-label="Main" className={`site-nav${open ? " is-open" : ""}`}>
        {NAV_ITEMS.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setOpen(false)}
            className={({ isActive }) => `site-nav-link${isActive ? " is-active" : ""}`}
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}