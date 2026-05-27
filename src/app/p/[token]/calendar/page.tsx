import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { prisma } from "@/lib/db";
import { ViewSwitcher } from "../view-switcher";
import { CalendarView } from "./calendar-view";

export const metadata = { title: "日曆視圖" };

interface PageProps {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ m?: string; y?: string }>;
}

export default async function CalendarPage({ params, searchParams }: PageProps) {
  const { token } = await params;
  const sp = await searchParams;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const [checklist, events] = await Promise.all([
    prisma.checklistItem.findMany({
      where: { projectId: project.id, dueDate: { not: null } },
      orderBy: { dueDate: "asc" },
    }),
    prisma.weddingEvent.findMany({
      where: { projectId: project.id, date: { not: null } },
    }),
  ]);

  const today = new Date();
  const year = Number(sp.y) || today.getFullYear();
  const month = Number(sp.m) || today.getMonth() + 1;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-rouge text-xs tracking-widest mb-1.5 uppercase">
            Calendar
          </p>
          <h1 className="font-serif text-2xl text-ink leading-tight">
            日曆視圖
          </h1>
          <p className="text-[12.5px] text-ink-soft mt-1">
            把所有有截止日 / 日期的事項放在月曆上。
          </p>
        </div>
        <ViewSwitcher token={token} current="calendar" />
      </div>

      <CalendarView
        token={token}
        year={year}
        month={month}
        checklist={checklist.map((c) => ({
          id: c.id,
          title: c.title,
          dueDate: c.dueDate?.toISOString() ?? null,
          done: c.done,
        }))}
        events={events.map((e) => ({
          id: e.id,
          title: e.title || e.type,
          date: e.date?.toISOString() ?? null,
          type: e.type,
        }))}
      />
    </div>
  );
}
