"use client";

import { useEffect, useState } from "react";

export function DismissOverlay({
  onClose,
  label,
}: {
  onClose: () => void;
  label: string;
}) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setArmed(true), 40);
    return () => clearTimeout(timer);
  }, []);

  return (
    <button
      type="button"
      aria-label={label}
      className={`fixed inset-0 z-30 cursor-default bg-ink/10 ${
        armed ? "pointer-events-auto" : "pointer-events-none"
      }`}
      onMouseDown={(event) => {
        event.preventDefault();
        onClose();
      }}
    />
  );
}
