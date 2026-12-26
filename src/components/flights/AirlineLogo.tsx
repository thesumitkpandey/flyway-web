import { Plane } from "lucide-react";

export function AirlineLogo({
  src,
  className,
}: {
  src?: string | null;
  className: string;
}) {
  if (!src) {
    return (
      <span
        className={`grid shrink-0 place-items-center rounded bg-theme-inactive text-theme-active ${className}`}
      >
        <Plane className="size-1/2" aria-hidden="true" />
      </span>
    );
  }

  return (
    // Supplier-hosted SVG, so image optimisation has nothing to do.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      loading="lazy"
      className={`shrink-0 rounded object-contain ${className}`}
    />
  );
}
