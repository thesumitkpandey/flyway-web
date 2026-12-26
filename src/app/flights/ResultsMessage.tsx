import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function ResultsMessage({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div
      role="status"
      className="flex flex-col items-center rounded-md bg-white px-6 py-16 text-center shadow-lift ring-1 ring-ink/8"
    >
      <span className="grid size-14 place-items-center rounded-md bg-theme-inactive text-theme-active">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight text-ink">
        {title}
      </h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-ink-soft">{body}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
