import type { ReactNode } from "react";

type PanelHeadingProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
};

export default function PanelHeading({
  title,
  description,
  action,
  compact = false,
}: PanelHeadingProps) {
  return (
    <div
      className={`flex items-start justify-between gap-3 border-b border-[color:var(--market-divider)] ${
        compact ? "px-3 py-2" : "px-4 py-4"
      }`}
    >
      <div>
        <h2 className="text-sm font-semibold text-[color:var(--market-value)]">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-xs text-[color:var(--market-muted)]">
            {description}
          </p>
        )}
      </div>

      {action}
    </div>
  );
}