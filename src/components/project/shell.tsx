import Link from "next/link";
import type { Project } from "@prisma/client";
import { SiteFooter } from "@/components/site/footer";
import { RealtimeSync } from "@/components/project/realtime-sync";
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

export function ProjectShell({
  project,
  mode,
  token,
  children,
}: {
  project: Project;
  mode: "edit" | "view";
  token: string;
  children: React.ReactNode;
}) {
  const base = mode === "edit" ? `/p/${token}` : `/p/v/${token}`;
  const coupleLabel =
    [project.partnerAName, project.partnerBName].filter(Boolean).join(" & ") ||
    "未命名婚禮專案";

  return (
    <>
      <RealtimeSync token={token} />
      <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="h-14 flex items-center justify-between">
            <Link href="/" className="font-serif text-rouge flex items-center gap-2">
              <span className="inline-block w-6 h-6 rounded-full bg-rouge text-paper text-xs flex items-center justify-center">
                囍
              </span>
              <span className="hidden sm:inline">WeddingDoor</span>
            </Link>
            <div className="text-sm text-ink-soft truncate max-w-[60%]">
              {coupleLabel}
              {mode === "view" && (
                <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-gold/20 text-gold border border-gold/30">
                  唯讀
                </span>
              )}
            </div>
            <Link
              href={`${base}/share`}
              className="text-sm text-rouge hover:text-rouge-deep"
            >
              分享
            </Link>
          </div>

          <nav className="flex gap-1 overflow-x-auto pb-2 -mx-2 px-2 text-sm">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={`${base}${n.href}`}
                className={cn(
                  "px-3 py-1.5 rounded-md whitespace-nowrap text-ink-soft hover:text-rouge hover:bg-paper-deep transition-colors",
                )}
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-7xl px-4 sm:px-6 py-8 w-full">
        {children}
      </main>

      <SiteFooter />
    </>
  );
}
