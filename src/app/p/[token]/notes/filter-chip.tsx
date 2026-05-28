"use client";

import { cn } from "@/lib/utils";

export function FilterChip({
  label,
  title,
  active,
  onClick,
}: {
  label: string;
  title?: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={cn(
        "text-[11px] px-2 py-0.5 rounded-full border transition-colors",
        active
          ? "bg-rouge text-white border-rouge"
          : "bg-white border-line-soft text-ink-soft hover:border-rouge/30",
      )}
    >
      {label}
    </button>
  );
}
