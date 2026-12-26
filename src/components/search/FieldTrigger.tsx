import type { ComponentProps } from "react";

/** "card" is the large homepage field, "bar" the slim one on the results page. */
export type FieldVariant = "card" | "bar";

type FieldTriggerProps = Omit<ComponentProps<"button">, "value"> & {
  label: string;
  value: string;
  /** Second line, shown on the card only. */
  hint?: string;
  /** Styles the value as a placeholder. */
  muted?: boolean;
  variant?: FieldVariant;
};

export function FieldTrigger({
  label,
  value,
  hint,
  muted = false,
  variant = "card",
  children,
  ...buttonProps
}: FieldTriggerProps) {
  if (variant === "bar") {
    return (
      <button
        type="button"
        className="block w-full rounded-t text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        {...buttonProps}
      >
        <span className="block text-[13px] font-medium text-white/80">
          {label}
        </span>
        <span className="mt-1 flex items-center justify-between gap-2 border-b border-white/35 pb-1.5 transition hover:border-white">
          <span
            className={`truncate text-[15px] font-bold ${muted ? "text-white/60" : "text-white"}`}
          >
            {value}
          </span>
          {children}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      className="flex w-full flex-col rounded-md px-4 py-3.5 text-left transition hover:bg-paper/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-active"
      {...buttonProps}
    >
      <span className="field-label">{label}</span>
      <span
        className={`mt-1 truncate font-display text-[1.35rem] leading-none font-semibold tracking-tight ${muted ? "text-ink-faint" : "text-ink"}`}
      >
        {value}
      </span>
      <span className="mt-1.5 truncate text-xs font-medium text-ink-soft">
        {hint}
      </span>
      {children}
    </button>
  );
}
