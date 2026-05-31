import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { prisma } from "@/lib/db";
import { buildFlow } from "@/lib/flow-builder";
import { FlowCanvasLazy } from "./flow-canvas-lazy";
import { ViewSwitcher } from "../view-switcher";

export const metadata = { title: "流程圖" };

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function FlowPage({ params }: PageProps) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const [events, checklist, budgetCats, members, timeline, positions, customEdges] =
    await Promise.all([
      prisma.weddingEvent.findMany({
        where: { projectId: project.id },
        orderBy: { date: "asc" },
      }),
      prisma.checklistItem.findMany({
        where: { projectId: project.id },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.budgetCategory.findMany({
        where: { projectId: project.id },
        include: { items: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.member.findMany({
        where: { projectId: project.id },
      }),
      prisma.timelineEvent.findMany({
        where: { projectId: project.id, scope: "DAY_OF" },
      }),
      prisma.flowNodePosition.findMany({
        where: { projectId: project.id },
      }),
      prisma.flowEdge.findMany({
        where: { projectId: project.id },
      }),
    ]);

  const flow = buildFlow({
    project,
    events,
    checklist,
    budgetCats,
    members,
    timeline,
    weddingDate:
      events.find((e) => e.type === "WEDDING")?.date ?? project.weddingDate ?? null,
    positions: positions.map((p) => ({
      nodeKey: p.nodeKey,
      x: p.x,
      y: p.y,
      pinned: p.pinned,
    })),
    customEdges: customEdges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      label: e.label,
    })),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-rouge text-xs tracking-widest mb-1.5 uppercase">
            Flow Chart
          </p>
          <h1 className="font-serif text-2xl text-ink leading-tight">
            婚禮流程圖
          </h1>
          <p className="text-[12.5px] text-ink-soft mt-1">
            從現有的事件、待辦、預算、人員自動產生節點。拖曳調整位置、按「整理畫面」一鍵排版。
          </p>
        </div>
        <ViewSwitcher token={token} current="flow" />
      </div>

      <FlowCanvasLazy token={token} flow={flow} />
    </div>
  );
}
