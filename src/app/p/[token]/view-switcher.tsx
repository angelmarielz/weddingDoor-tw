"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

export type ViewMode = "flow" | "list" | "kanban" | "calendar";

const VIEWS: { id: ViewMode; label: string; icon: string; href: string }[] = [
  { id: "flow",     label: "流程圖", icon: "🌐", href: "/flow" },
  { id: "list",     label: "清單",   icon: "📋", href: "/checklist" },
  { id: "kanban",   label: "看板",   icon: "📑", href: "/kanban" },
  { id: "calendar", label: "日曆",   icon: "📅", href: "/calendar" },
];

export function ViewSwitcher({
  token,
  current,
}: {
  token: string;
  current: ViewMode;
}) {
  return (
    <div className="inline-flex items-center bg-paper-deep/60 border border-line-soft rounded-full p-1 gap-0.5 backdrop-blur">
      {VIEWS.map((v) => {
        const active = v.id === current;
        return (
          <Link
            key={v.id}
            href={`/p/${token}${v.href}`}
            className={cn(
              "px-3 py-1.5 rounded-full text-[12px] transition-all flex items-center gap-1.5",
              active
                ? "bg-paper text-rouge shadow-sm font-medium"
                : "text-ink-soft hover:text-ink",
            )}
          >
            <span aria-hidden>{v.icon}</span>
            <span className="hidden sm:inline">{v.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
