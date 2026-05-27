"use client";

import { useTransition } from "react";
import type { ChecklistItem } from "@prisma/client";
import { cn, formatDateTW } from "@/lib/utils";
import { toggleChecklistAction } from "../checklist/actions";

const COLUMNS: { id: "todo" | "doing" | "done"; title: string; tone: string; sub: string }[] = [
  { id: "todo",  title: "未開始", tone: "bg-paper-deep/40 border-line",          sub: "尚未到截止日" },
  { id: "doing", title: "進行中", tone: "bg-gold-soft/40 border-gold/40",        sub: "已逾期 / 緊急" },
  { id: "done",  title: "已完成", tone: "bg-jade-soft/40 border-jade/40",        sub: "✓ 收工" },
];

export function KanbanBoard({
  token,
  todo,
  doing,
  done,
}: {
  token: string;
  todo: ChecklistItem[];
  doing: ChecklistItem[];
  done: ChecklistItem[];
}) {
  const buckets: Record<"todo" | "doing" | "done", ChecklistItem[]> = {
    todo,
    doing,
    done,
  };

  return (
    <div className="grid sm:grid-cols-3 gap-3 lg:gap-4">
      {COLUMNS.map((col) => {
        const items = buckets[col.id];
        return (
          <div
            key={col.id}
            className={cn(
              "rounded-2xl border p-4 min-h-[60vh]",
              col.tone,
            )}
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="font-medium text-ink">{col.title}</div>
                <div className="text-[10.5px] text-ink-soft">{col.sub}</div>
              </div>
              <span className="text-[11px] tabular-nums bg-paper/70 px-2 py-0.5 rounded-full border border-line-soft">
                {items.length}
              </span>
            </div>

            <ul className="space-y-2">
              {items.length === 0 && (
                <li className="text-center text-[11px] text-ink-mute italic py-8">
                  — 空 —
                </li>
              )}
              {items.map((it) => (
                <KanbanCard key={it.id} token={token} item={it} />
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function KanbanCard({ token, item }: { token: string; item: ChecklistItem }) {
  const [pending, start] = useTransition();
  function toggle() {
    start(async () => {
      await toggleChecklistAction(token, item.id, !item.done);
    });
  }
  const overdue = !item.done && item.dueDate && new Date(item.dueDate) < new Date();
  return (
    <li
      className={cn(
        "bg-paper rounded-lg border border-line-soft p-3 hover:shadow-sm transition-shadow group",
        pending && "opacity-60",
      )}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={toggle}
          className={cn(
            "flex-shrink-0 w-4 h-4 mt-0.5 rounded border-2 flex items-center justify-center transition-colors",
            item.done ? "bg-jade border-jade text-white" : "border-line hover:border-rouge",
          )}
          aria-label={item.done ? "標為未完成" : "標為完成"}
        >
          {item.done && <span className="text-[9px] leading-none">✓</span>}
        </button>
        <div className="flex-1 min-w-0">
          <div
            className={cn(
              "text-[13px] text-ink leading-snug",
              item.done && "line-through text-ink-soft",
            )}
          >
            {item.title}
          </div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {item.category && (
              <span className="text-[10px] text-ink-soft px-1.5 py-0.5 rounded bg-paper-deep">
                {item.category}
              </span>
            )}
            {item.dueDate && (
              <span
                className={cn(
                  "text-[10px] tabular-nums",
                  overdue ? "text-rouge font-medium" : "text-ink-soft",
                )}
              >
                {overdue && "⚠ "}
                {formatDateTW(new Date(item.dueDate))}
              </span>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}
