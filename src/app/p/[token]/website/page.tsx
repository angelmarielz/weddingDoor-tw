import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { listWebsitePages, PAGE_LABELS, PUBLIC_PAGE_ORDER, type PageKey } from "@/lib/website";
import { prisma } from "@/lib/db";
import { WebsiteEditor } from "./editor";

export const metadata = { title: "婚禮網站編輯器" };

interface PageProps {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ tab?: string }>;
}

export default async function WebsiteEditorPage({ params, searchParams }: PageProps) {
  const { token } = await params;
  const { tab } = await searchParams;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const [pages, events, guestbookEntries, rsvpGuestCount] = await Promise.all([
    listWebsitePages(project.id),
    prisma.weddingEvent.findMany({
      where: { projectId: project.id },
      orderBy: [{ date: "asc" }, { id: "asc" }],
    }),
    prisma.guestbookEntry.findMany({
      where: { projectId: project.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.guest.count({
      where: { projectId: project.id, rsvpToken: { not: null } },
    }),
  ]);

  const pageMap: Partial<Record<PageKey, { id: string; title: string; content: unknown; isPublic: boolean }>> = {};
  for (const p of pages) {
    pageMap[p.pageKey as PageKey] = {
      id: p.id,
      title: p.title,
      content: p.content,
      isPublic: p.isPublic,
    };
  }

  const activeTab = ((tab as PageKey) && PUBLIC_PAGE_ORDER.includes(tab as PageKey))
    ? (tab as PageKey | "settings")
    : "settings";

  const publicUrl = `/w/${project.slug}`;

  return (
    <div className="space-y-6">
      <header className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <span className="pill pill-plum mb-3">婚禮網站</span>
          <h1 className="font-serif text-3xl sm:text-[2.2rem] mt-1">
            婚禮網站編輯器
          </h1>
          <p className="text-ink-soft text-sm mt-2 max-w-2xl">
            這裡編輯的是你要分享給賓客的「公開婚禮網站」。
            每個分頁右下角可以單獨關閉發佈，只有公開的頁面會出現在賓客眼前。
          </p>
        </div>
        <a
          href={publicUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-line bg-white text-sm hover:border-rouge hover:text-rouge transition-colors"
        >
          <span>在新分頁預覽</span>
          <span aria-hidden>↗</span>
        </a>
      </header>

      <WebsiteEditor
        token={token}
        slug={project.slug}
        themeColor={project.themeColor ?? "#d3577a"}
        themeStyle={(project as { themeStyle?: string | null }).themeStyle ?? "classic"}
        coverPhoto={project.coverPhoto ?? ""}
        partnerAName={project.partnerAName ?? ""}
        partnerBName={project.partnerBName ?? ""}
        pages={pageMap}
        events={events}
        guestbookEntries={guestbookEntries}
        rsvpGuestCount={rsvpGuestCount}
        activeTab={activeTab}
        publicBaseUrl={publicUrl}
      />
    </div>
  );
}
