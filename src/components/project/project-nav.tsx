"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: string;
};

type NavGroup = {
  /** Stable key for collapse state persistence. */
  key: string;
  label: string;
  items: NavItem[];
};

const GROUPS: NavGroup[] = [
  {
    key: "main",
    label: "",
    items: [
      { href: "",      label: "總覽",    icon: "🏡" },
      { href: "/flow", label: "流程圖",  icon: "🌐" },
    ],
  },
  {
    key: "prep",
    label: "籌備",
    items: [
      { href: "/guests",    label: "賓客名單", icon: "💌" },
      { href: "/budget",    label: "預算",     icon: "💰" },
      { href: "/gifts",     label: "紅包",     icon: "🧧" },
      { href: "/checklist", label: "清單",     icon: "✅" },
      { href: "/dresses",   label: "禮服",     icon: "👗" },
    ],
  },
  {
    key: "views",
    label: "視圖",
    items: [
      { href: "/kanban",   label: "看板",   icon: "📑" },
      { href: "/calendar", label: "日曆",   icon: "📅" },
    ],
  },
  {
    key: "dayof",
    label: "當日",
    items: [
      { href: "/timeline", label: "流程",   icon: "⏰" },
      { href: "/seating",  label: "桌位圖", icon: "🪑" },
      { href: "/menu",     label: "菜單",   icon: "🍽" },
    ],
  },
  {
    key: "external",
    label: "對外",
    items: [
      { href: "/website", label: "婚禮網站", icon: "🌐" },
      { href: "/photos",  label: "相簿",     icon: "📷" },
    ],
  },
  {
    key: "other",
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

/** Flat list for the mobile horizontal nav. */
const FLAT = GROUPS.flatMap((g) => g.items);

/** Group keys that should be expanded by default. */
const DEFAULT_EXPANDED = new Set(["main", "prep", "views"]);

function useActiveHref(base: string) {
  const pathname = usePathname() || "";
  return (href: string) => {
    const full = `${base}${href}`;
    if (href === "") return pathname === full || pathname === `${full}/`;
    return pathname === full || pathname.startsWith(`${full}/`);
  };
}

/** Read/write collapse state. Key includes the base so different projects
 *  remember independently. */
function useCollapseState(base: string) {
  const storageKey = `wd_nav_open_${base}`;
  const [open, setOpen] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const g of GROUPS) init[g.key] = DEFAULT_EXPANDED.has(g.key);
    return init;
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) setOpen(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, [storageKey]);

  function toggle(key: string) {
    setOpen((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  function setAll(value: boolean) {
    const next: Record<string, boolean> = {};
    for (const g of GROUPS) {
      // Always keep the un-named "main" group open
      next[g.key] = g.label === "" ? true : value;
    }
    setOpen(next);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }

  return { open, toggle, setAll, hydrated };
}

/* ── Vertical sidebar nav (desktop) ─────────────────────────── */

export function ProjectSideNav({
  base,
  compact = false,
}: {
  base: string;
  /** When true, shows icon-only mode (no labels, no group headers). */
  compact?: boolean;
}) {
  const isActive = useActiveHref(base);
  const { open, toggle, setAll, hydrated } = useCollapseState(base);

  if (compact) {
    return (
      <nav className="flex flex-col gap-1 py-4 px-2">
        {FLAT.map((n) => {
          const active = isActive(n.href);
          return (
            <Link
              key={n.href}
              href={`${base}${n.href}`}
              aria-current={active ? "page" : undefined}
              title={n.label}
              className={cn(
                "group flex items-center justify-center w-9 h-9 rounded-lg text-[16px] transition-colors mx-auto",
                active
                  ? "bg-rouge-tint ring-1 ring-rouge-soft"
                  : "hover:bg-rouge-tint/60",
              )}
            >
              <span aria-hidden>{n.icon}</span>
              <span className="sr-only">{n.label}</span>
            </Link>
          );
        })}
      </nav>
    );
  }

  const allCollapsed = GROUPS.filter((g) => g.label !== "").every(
    (g) => !open[g.key],
  );

  return (
    <nav className="flex flex-col py-3 px-2">
      <div className="px-2 mb-2 flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-ink-mute">
        <span>Project</span>
        <button
          type="button"
          onClick={() => setAll(allCollapsed)}
          className="text-[10px] text-ink-mute hover:text-rouge transition-colors"
          title={allCollapsed ? "全部展開" : "全部收起"}
        >
          {allCollapsed ? "全部展開" : "全部收起"}
        </button>
      </div>

      {GROUPS.map((g) => {
        const hasLabel = g.label !== "";
        const isOpen = hasLabel ? !!open[g.key] : true;
        const activeInGroup = g.items.some((i) => isActive(i.href));
        return (
          <div key={g.key} className="mb-2 last:mb-0">
            {hasLabel && (
              <button
                type="button"
                onClick={() => toggle(g.key)}
                aria-expanded={isOpen}
                className={cn(
                  "w-full flex items-center justify-between px-2 py-1 mb-1 rounded-md text-[10px] uppercase tracking-[0.22em] transition-colors",
                  activeInGroup
                    ? "text-rouge-deep"
                    : "text-ink-mute hover:text-ink",
                )}
              >
                <span className="flex items-center gap-1.5">
                  <span>{g.label}</span>
                  {!isOpen && activeInGroup && (
                    <span
                      className="w-1 h-1 rounded-full bg-rouge"
                      aria-label="目前頁面在這個分類"
                    />
                  )}
                </span>
                <Chevron open={isOpen} />
              </button>
            )}
            <ul
              className={cn(
                "space-y-0.5 overflow-hidden transition-all duration-200",
                isOpen
                  ? "max-h-[600px] opacity-100"
                  : "max-h-0 opacity-0",
              )}
              // Prevent the pre-hydration default of all-expanded from
              // flickering closed for groups that should default to closed.
              hidden={hydrated && !isOpen}
            >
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
        );
      })}
    </nav>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      className={cn(
        "transition-transform duration-200 flex-shrink-0",
        open ? "rotate-180" : "rotate-0",
      )}
      aria-hidden
    >
      <path
        d="M2 4 L5 7 L8 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ── Horizontal scrollable nav (mobile / tablet) ──────────── */

export function ProjectTopNav({ base }: { base: string }) {
  const isActive = useActiveHref(base);
  return (
    <nav className="flex gap-1 overflow-x-auto py-1.5 -mx-2 px-2 text-sm relative lg:hidden wd-thin-scroll">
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
