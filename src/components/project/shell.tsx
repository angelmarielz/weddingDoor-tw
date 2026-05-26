import Link from "next/link";
import type { Project } from "@prisma/client";
import { RealtimeSync } from "@/components/project/realtime-sync";
import {
  ProjectSideNav,
  ProjectTopNav,
} from "@/components/project/project-nav";
import { getCurrentUser } from "@/lib/auth";

export async function ProjectShell({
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
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen flex flex-col bg-paper-deep/30">
      <RealtimeSync token={token} />

      {/* Thin top bar — workspace chrome */}
      <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur border-b border-line">
        <div className="px-4 sm:px-6 h-12 flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-rouge font-serif hover:opacity-80 transition-opacity flex-shrink-0"
            title="返回 WeddingDoor"
          >
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rouge text-paper text-[11px]">
              囍
            </span>
            <span className="hidden sm:inline text-[15px]">WeddingDoor</span>
          </Link>

          <span className="text-line hidden sm:inline" aria-hidden>/</span>

          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-[0.22em] text-ink-mute leading-none">
                {mode === "view" ? "Viewing project" : "Editing project"}
              </div>
              <div className="text-sm font-medium truncate text-ink">
                {coupleLabel}
              </div>
            </div>
            {mode === "view" && (
              <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded-full bg-gold-soft text-gold border border-gold/30 flex-shrink-0">
                唯讀
              </span>
            )}
          </div>

          <Link
            href={`${base}/share`}
            className="text-xs sm:text-sm text-rouge hover:text-rouge-deep transition-colors flex-shrink-0 px-2.5 py-1 rounded-md hover:bg-rouge-tint"
          >
            分享
          </Link>

          {user && (
            <Link
              href="/projects"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-ink-soft hover:text-rouge transition-colors flex-shrink-0 pl-3 ml-1 border-l border-line-soft"
              title={`登入為 ${user.email}・回到我的專案`}
            >
              <span
                className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rouge-tint text-rouge-deep text-[11px] font-medium"
                aria-hidden
              >
                {(user.name || user.email)[0]?.toUpperCase()}
              </span>
              <span className="hidden lg:inline">我的專案</span>
            </Link>
          )}
        </div>

        {/* Mobile horizontal nav */}
        <div className="px-4 sm:px-6 border-t border-line-soft/60 lg:hidden">
          <ProjectTopNav base={base} />
        </div>
      </header>

      {/* Workspace body — sidebar + content */}
      <div className="flex-1 flex">
        {/* Sidebar (desktop) */}
        <aside className="hidden lg:block w-56 flex-shrink-0 border-r border-line bg-paper/60 sticky top-12 self-start h-[calc(100vh-3rem)] overflow-y-auto">
          <ProjectSideNav base={base} />
        </aside>

        {/* Main content area — feels like a notebook page */}
        <main className="flex-1 min-w-0">
          <div className="mx-auto max-w-5xl px-4 sm:px-8 py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
