import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { listTimeline } from "@/lib/schedule";
import { TimelineEditor } from "./timeline-editor";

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
    <div>
      <header className="mb-8 pb-6 border-b border-line-soft">
        <p className="text-rouge text-xs tracking-[0.25em] uppercase mb-2">
          Day-of Timeline
        </p>
        <h1 className="font-serif text-3xl text-ink mb-2">
          婚禮當日流程
        </h1>
        <p className="text-ink-soft text-sm leading-relaxed max-w-2xl">
          按照早上化妝、迎娶、儀式、宴客的順序排好每段時間。
          每一段都可以直接點擊欄位修改、拖曳重新排序、滑鼠停留在段落旁可以插入新段落。
          完成後可以列印給工作人員看。
        </p>
      </header>

      <TimelineEditor token={token} scope="DAY_OF" events={dayOf} />
    </div>
  );
}
