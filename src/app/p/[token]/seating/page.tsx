import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { getOrCreateDefaultChart, listEligibleGuests } from "@/lib/seating";
import { SeatingBoard } from "./seating-board";

export const metadata = { title: "桌位圖" };

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function SeatingPage({ params }: PageProps) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const [chart, guests] = await Promise.all([
    getOrCreateDefaultChart(project.id),
    listEligibleGuests(project.id),
  ]);

  const totalSeats = chart.tables.reduce((sum, t) => sum + t.capacity, 0);
  const assignedSeats = chart.tables.reduce(
    (sum, t) => sum + t.seats.filter((s) => s.guestId).length,
    0,
  );

  return (
    <div className="space-y-8">
      <header className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <span className="pill pill-plum mb-3">桌位圖</span>
          <h1 className="font-serif text-3xl sm:text-[2.2rem] mt-1">
            {chart.tables.length} 桌 ・ {assignedSeats} / {totalSeats} 座位已分配
          </h1>
          <p className="text-ink-soft text-sm mt-2">
            這裡只會列出「已回覆出席」的賓客（共 {guests.length} 位）。
            還沒回覆的可以先在賓客名單把 RSVP 改成出席。
          </p>
        </div>
      </header>

      <SeatingBoard
        token={token}
        chartId={chart.id}
        tables={chart.tables}
        guests={guests}
      />
    </div>
  );
}
