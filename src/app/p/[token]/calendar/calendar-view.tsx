"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

type Item = { id: string; title: string; dueDate: string | null; done: boolean };
type Event = { id: string; title: string; date: string | null; type: string };

export function CalendarView({
  token,
  year,
  month,
  checklist,
  events,
}: {
  token: string;
  year: number;
  month: number;
  checklist: Item[];
  events: Event[];
}) {
  // First day of month + total days
  const firstDay = new Date(year, month - 1, 1);
  const totalDays = new Date(year, month, 0).getDate();
  const startWeekday = firstDay.getDay(); // 0 = Sun

  // Group items by date string YYYY-MM-DD
  const map = new Map<string, { items: Item[]; events: Event[] }>();
  function key(d: Date | string): string {
    const dt = typeof d === "string" ? new Date(d) : d;
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  }
  for (const it of checklist) {
    if (!it.dueDate) continue;
    const k = key(it.dueDate);
    if (!map.has(k)) map.set(k, { items: [], events: [] });
    map.get(k)!.items.push(it);
  }
  for (const ev of events) {
    if (!ev.date) continue;
    const k = key(ev.date);
    if (!map.has(k)) map.set(k, { items: [], events: [] });
    map.get(k)!.events.push(ev);
  }

  const prevMonth = month === 1 ? { y: year - 1, m: 12 } : { y: year, m: month - 1 };
  const nextMonth = month === 12 ? { y: year + 1, m: 1 } : { y: year, m: month + 1 };

  const todayKey = key(new Date());

  return (
    <div className="card-soft p-3 sm:p-4">
      {/* Month nav */}
      <div className="flex items-center justify-between mb-3">
        <Link
          href={`/p/${token}/calendar?y=${prevMonth.y}&m=${prevMonth.m}`}
          className="px-3 py-1.5 rounded-md text-sm text-ink-soft hover:text-rouge hover:bg-paper-deep transition-colors"
        >
          ← {prevMonth.y}.{String(prevMonth.m).padStart(2, "0")}
        </Link>
        <div className="font-serif text-lg sm:text-xl text-ink">
          {year} 年 {month} 月
        </div>
        <Link
          href={`/p/${token}/calendar?y=${nextMonth.y}&m=${nextMonth.m}`}
          className="px-3 py-1.5 rounded-md text-sm text-ink-soft hover:text-rouge hover:bg-paper-deep transition-colors"
        >
          {nextMonth.y}.{String(nextMonth.m).padStart(2, "0")} →
        </Link>
      </div>

      {/* Weekday header */}
      <div className="grid grid-cols-7 mb-1 text-center text-[10.5px] uppercase tracking-wider text-ink-mute">
        {["日", "一", "二", "三", "四", "五", "六"].map((d) => (
          <div key={d} className="py-1.5">{d}</div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-px bg-line-soft rounded-lg overflow-hidden">
        {Array.from({ length: startWeekday }, (_, i) => (
          <div key={`pad-${i}`} className="aspect-square sm:aspect-[1.3/1] bg-paper-deep/30 min-h-16" />
        ))}
        {Array.from({ length: totalDays }, (_, i) => {
          const day = i + 1;
          const k = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const cell = map.get(k);
          const isToday = k === todayKey;
          return (
            <div
              key={day}
              className={cn(
                "bg-paper p-1.5 sm:p-2 min-h-16 sm:min-h-24 flex flex-col gap-1",
                isToday && "ring-2 ring-rouge ring-inset",
              )}
            >
              <div
                className={cn(
                  "text-[11px] tabular-nums leading-none",
                  isToday ? "text-rouge font-semibold" : "text-ink-soft",
                )}
              >
                {day}
              </div>
              <div className="flex-1 space-y-0.5 overflow-hidden">
                {cell?.events.map((ev) => (
                  <div
                    key={ev.id}
                    className="text-[9.5px] sm:text-[10px] truncate rounded px-1 py-0.5 bg-rouge-tint text-rouge-deep font-medium"
                    title={ev.title}
                  >
                    ✦ {ev.title}
                  </div>
                ))}
                {cell?.items.map((it) => (
                  <div
                    key={it.id}
                    className={cn(
                      "text-[9.5px] sm:text-[10px] truncate rounded px-1 py-0.5",
                      it.done
                        ? "bg-jade-soft/60 text-jade line-through"
                        : "bg-plum-soft/70 text-plum-deep",
                    )}
                    title={it.title}
                  >
                    {it.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 text-[11px] text-ink-soft flex items-center gap-4 justify-center flex-wrap">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-rouge-tint border border-rouge-soft" />
          婚禮事件
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-plum-soft border border-plum-soft" />
          待辦
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-jade-soft border border-jade-soft" />
          已完成
        </span>
      </div>
    </div>
  );
}
