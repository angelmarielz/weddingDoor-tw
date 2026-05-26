import Link from "next/link";
import type { Project } from "@prisma/client";
import { SiteFooter } from "@/components/site/footer";
import { RealtimeSync } from "@/components/project/realtime-sync";
import { ProjectNav } from "@/components/project/project-nav";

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

          <ProjectNav base={base} />
        </div>
      </header>

      <main className="flex-1 mx-auto max-w-7xl px-4 sm:px-6 py-8 w-full">
        {children}
      </main>

      <SiteFooter />
    </>
  );
}
