"use client";

import { useTransition } from "react";
import type { ChecklistItem, Member } from "@prisma/client";
import { cn, formatDateTW } from "@/lib/utils";
import {
  deleteChecklistAction,
  toggleChecklistAction,
} from "./actions";

type Item = ChecklistItem & { assignee: Member | null };

export function ChecklistView({
  token,
  items,
}: {
  token: string;
  items: Item[];
}) {
  // Group by category
  const groups = new Map<string, Item[]>();
  for (const it of items) {
    const key = it.category ?? "其他";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(it);
  }

  return (
    <div className="space-y-6">
      {Array.from(groups.entries()).map(([cat, list]) => (
        <section key={cat} className="card-soft p-5">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <span className="text-rouge">●</span>
            {cat}
            <span className="text-xs text-ink-soft font-normal">
              ({list.filter((i) => i.done).length}/{list.length})
            </span>
          </h3>
          <ul className="space-y-2">
            {list.map((it) => (
              <ItemRow key={it.id} token={token} item={it} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function ItemRow({ token, item }: { token: string; item: Item }) {
  const [pending, start] = useTransition();

  function toggle() {
    start(async () => {
      await toggleChecklistAction(token, item.id, !item.done);
    });
  }
  function remove() {
    if (!confirm(`刪除「${item.title}」？`)) return;
    start(async () => {
      await deleteChecklistAction(token, item.id);
    });
  }

  return (
    <li
      className={cn(
        "flex items-start gap-3 py-1.5 group",
        pending && "opacity-60",
      )}
    >
      <button
        type="button"
        onClick={toggle}
        className={cn(
          "mt-0.5 w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors",
          item.done
            ? "bg-jade border-jade text-white"
            : "border-line hover:border-rouge",
        )}
        aria-label={item.done ? "標記為未完成" : "標記為完成"}
      >
        {item.done && <span className="text-xs leading-none">✓</span>}
      </button>
      <div className="flex-1 min-w-0">
        <div
          className={cn(
            "text-sm",
            item.done && "line-through text-ink-soft",
          )}
        >
          {item.title}
        </div>
        {item.description && (
          <div className="text-xs text-ink-soft mt-0.5">{item.description}</div>
        )}
        {item.dueDate && (
          <div className="text-xs text-rouge mt-0.5">
            截止：{formatDateTW(item.dueDate)}
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={remove}
        className="opacity-0 group-hover:opacity-100 text-xs text-ink-soft hover:text-rouge transition-opacity"
        aria-label="刪除"
      >
        ✕
      </button>
    </li>
  );
}
