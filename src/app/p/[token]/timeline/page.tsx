import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { listTimeline } from "@/lib/schedule";
import { TimelineView } from "./timeline-view";

export const metadata = { title: "婚禮當日流程" };

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function TimelinePage({ params }: PageProps) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const dayOf = await listTimeline(project.id, "DAY_OF");

  return (
    <div className="space-y-8">
      <header>
        <p className="text-rouge text-xs tracking-widest mb-2">婚禮當日流程</p>
        <h1 className="font-serif text-3xl mb-2">
          {dayOf.length} 段時程
        </h1>
        <p className="text-ink-soft text-sm">
          內建台灣婚禮從清晨化妝到送客的標準流程，你可以調整時間、新增段落、刪除不需要的段落。
        </p>
      </header>

      <TimelineView token={token} events={dayOf} />
    </div>
  );
}
