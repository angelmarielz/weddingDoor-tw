"use client";

import { cn } from "@/lib/utils";

export function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "px-4 py-2 rounded-md text-sm font-medium transition-colors",
        active
          ? "bg-rouge text-white"
          : "text-ink-soft hover:text-ink hover:bg-paper-deep",
      )}
    >
      {children}
    </button>
  );
}
