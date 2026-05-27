"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: string;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

const GROUPS: NavGroup[] = [
  {
    label: "",
    items: [
      { href: "",      label: "總覽",    icon: "🏡" },
      { href: "/flow", label: "流程圖",  icon: "🌐" },
    ],
  },
  {
    label: "籌備",
    items: [
      { href: "/guests",    label: "賓客名單", icon: "💌" },
      { href: "/budget",    label: "預算",     icon: "💰" },
      { href: "/gifts",     label: "紅包",     icon: "🧧" },
      { href: "/checklist", label: "清單",     icon: "✅" },
    ],
  },
  {
    label: "視圖",
    items: [
      { href: "/kanban",   label: "看板",   icon: "📑" },
      { href: "/calendar", label: "日曆",   icon: "📅" },
    ],
  },
  {
    label: "當日",
    items: [
      { href: "/timeline", label: "流程",   icon: "⏰" },
      { href: "/seating",  label: "桌位圖", icon: "🪑" },
      { href: "/menu",     label: "菜單",   icon: "🍽" },
    ],
  },
  {
    label: "對外",
    items: [
      { href: "/website", label: "婚禮網站", icon: "🌐" },
      { href: "/photos",  label: "相簿",     icon: "📷" },
    ],
  },
  {
    label: "其他",
    items: [
      { href: "/cards",    label: "成就卡",   icon: "🎴" },
      { href: "/capsule",  label: "膠囊",     icon: "💗" },
      { href: "/notes",    label: "筆記",     icon: "📝" },
      { href: "/share",    label: "分享",     icon: "🔗" },
      { href: "/settings", label: "設定",     icon: "⚙️" },
    ],
  },
];

/** 把所有 nav items 平鋪成單一陣列，用於水平 mobile nav 與比對。 */
const FLAT = GROUPS.flatMap((g) => g.items);

function useActiveHref(base: string) {
  const pathname = usePathname() || "";
  return (href: string) => {
    const full = `${base}${href}`;
    if (href === "") return pathname === full || pathname === `${full}/`;
    return pathname === full || pathname.startsWith(`${full}/`);
  };
}

/* ── Vertical sidebar nav (desktop) ─────────────────────────── */

export function ProjectSideNav({ base }: { base: string }) {
  const isActive = useActiveHref(base);
  return (
    <nav className="flex flex-col gap-5 py-5 px-2.5">
      {GROUPS.map((g, gi) => (
        <div key={gi}>
          {g.label && (
            <div className="text-[10px] uppercase tracking-[0.22em] text-ink-mute mb-1.5 px-2.5">
              {g.label}
            </div>
          )}
          <ul className="space-y-0.5">
            {g.items.map((n) => {
              const active = isActive(n.href);
              return (
                <li key={n.href}>
                  <Link
                    href={`${base}${n.href}`}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group flex items-center gap-2.5 px-2 py-1.5 rounded-md text-sm transition-colors",
                      active
                        ? "bg-rouge-tint text-rouge-deep font-medium shadow-[inset_0_0_0_1px_var(--color-rouge-soft)]"
                        : "text-ink-soft hover:text-rouge hover:bg-paper-deep/60",
                    )}
                  >
                    <span
                      className={cn(
                        "w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-lg text-[15px] leading-none transition-colors",
                        active
                          ? "bg-rouge-soft"
                          : "bg-paper-deep/80 group-hover:bg-rouge-tint",
                      )}
                      aria-hidden
                    >
                      {n.icon}
                    </span>
                    <span className="truncate">{n.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/* ── Horizontal scrollable nav (mobile / tablet) ──────────── */

export function ProjectTopNav({ base }: { base: string }) {
  const isActive = useActiveHref(base);
  return (
    <nav className="flex gap-1 overflow-x-auto py-1.5 -mx-2 px-2 text-sm relative lg:hidden">
      {FLAT.map((n) => {
        const active = isActive(n.href);
        return (
          <Link
            key={n.href}
            href={`${base}${n.href}`}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative px-3 py-1.5 rounded-md whitespace-nowrap transition-colors flex items-center gap-1.5",
              active
                ? "bg-rouge-tint text-rouge-deep font-medium shadow-[inset_0_0_0_1px_var(--color-rouge-soft)]"
                : "text-ink-soft hover:text-rouge hover:bg-paper-deep",
            )}
          >
            <span className="text-[14px] leading-none" aria-hidden>
              {n.icon}
            </span>
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}

/* ── Legacy export name (top-bar variant) ─────────────────── */
export const ProjectNav = ProjectTopNav;
