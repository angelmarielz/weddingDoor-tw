import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { prisma } from "@/lib/db";
import { ViewSwitcher } from "../view-switcher";
import { KanbanBoard } from "./kanban-board";

export const metadata = { title: "看板視圖" };

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function KanbanPage({ params }: PageProps) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const items = await prisma.checklistItem.findMany({
    where: { projectId: project.id },
    orderBy: { sortOrder: "asc" },
  });

  // Split into 3 columns
  const now = new Date();
  const todo = items.filter(
    (i) => !i.done && (!i.dueDate || new Date(i.dueDate) >= now),
  );
  const doing = items.filter(
    (i) => !i.done && i.dueDate && new Date(i.dueDate) < now,
  );
  const done = items.filter((i) => i.done);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-rouge text-xs tracking-widest mb-1.5 uppercase">
            Kanban Board
          </p>
          <h1 className="font-serif text-2xl text-ink leading-tight">
            看板視圖
          </h1>
          <p className="text-[12.5px] text-ink-soft mt-1">
            把待辦依「未開始 / 進行中 / 已完成」分欄。逾期未完成自動進入「進行中」欄。
          </p>
        </div>
        <ViewSwitcher token={token} current="kanban" />
      </div>

      <KanbanBoard token={token} todo={todo} doing={doing} done={done} />
    </div>
  );
}
