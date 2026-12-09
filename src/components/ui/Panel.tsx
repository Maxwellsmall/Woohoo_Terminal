import type { ReactNode } from "react";

interface PanelProps {
  children: ReactNode;
  className?: string;
  title?: string;
  action?: ReactNode;
}

export default function Panel({
  children,
  className = "",
  title,
  action,
}: PanelProps) {
  return (
    <section
      className={`min-w-0 rounded-2xl border border-[color:var(--market-divider)] bg-[color:var(--terminal-panel)] shadow-[var(--shadow)] ${className}`}
    >
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 border-b border-[color:var(--market-divider)] px-4 py-3">
          {title && (
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[color:var(--market-muted)]">
              {title}
            </h2>
          )}

          {action}
        </div>
      )}

      <div className="p-4">{children}</div>
    </section>
  );
}