"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "",          label: "總覽" },
  { href: "/guests",   label: "賓客名單" },
  { href: "/budget",   label: "預算" },
  { href: "/gifts",    label: "紅包" },
  { href: "/checklist",label: "清單" },
  { href: "/timeline", label: "流程" },
  { href: "/seating",  label: "桌位圖" },
  { href: "/menu",     label: "菜單" },
  { href: "/website",  label: "婚禮網站" },
  { href: "/photos",   label: "相簿" },
  { href: "/notes",    label: "筆記" },
  { href: "/share",    label: "分享" },
  { href: "/settings", label: "設定" },
];

export function ProjectNav({ base }: { base: string }) {
  const pathname = usePathname() || "";

  function isActive(href: string) {
    const full = `${base}${href}`;
    if (href === "") {
      // overview — only match exact (or with trailing slash)
      return pathname === full || pathname === `${full}/`;
    }
    return pathname === full || pathname.startsWith(`${full}/`);
  }

  return (
    <nav className="flex gap-1 overflow-x-auto py-1.5 -mx-2 px-2 text-sm relative">
      {NAV.map((n) => {
        const active = isActive(n.href);
        return (
          <Link
            key={n.href}
            href={`${base}${n.href}`}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative px-3 py-1.5 rounded-md whitespace-nowrap transition-colors",
              active
                ? "bg-rouge-tint text-rouge-deep font-medium shadow-[inset_0_0_0_1px_var(--color-rouge-soft)]"
                : "text-ink-soft hover:text-rouge hover:bg-paper-deep",
            )}
          >
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
