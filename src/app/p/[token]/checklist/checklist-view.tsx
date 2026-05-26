"use client";

import { useRef, useState, useTransition } from "react";
import type { ChecklistItem, Member } from "@prisma/client";
import { cn, formatDateTW } from "@/lib/utils";
import {
  addChecklistAction,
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
  // Group by category, preserving first-seen order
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
          <QuickAdd token={token} category={cat} />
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

/** 在某分類下方快速新增任務 */
function QuickAdd({ token, category }: { token: string; category: string }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function submit(title: string, dueDate: string | null) {
    const t = title.trim();
    if (!t) {
      setOpen(false);
      return;
    }
    const fd = new FormData();
    fd.set("title", t);
    fd.set("category", category);
    if (dueDate) fd.set("dueDate", dueDate);
    start(async () => {
      await addChecklistAction(token, fd);
      if (inputRef.current) inputRef.current.value = "";
      // keep open so user can add multiple in a row
      inputRef.current?.focus();
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setTimeout(() => inputRef.current?.focus(), 0);
        }}
        className="mt-3 w-full flex items-center gap-2 py-1.5 text-xs text-ink-mute hover:text-rouge transition-colors group/add"
      >
        <span className="w-5 h-5 rounded border-2 border-dashed border-line group-hover/add:border-rouge flex items-center justify-center text-rouge">
          +
        </span>
        <span>新增任務</span>
      </button>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        submit(
          String(fd.get("title") ?? ""),
          String(fd.get("dueDate") ?? "") || null,
        );
      }}
      className="mt-3 flex flex-wrap items-center gap-2"
    >
      <span
        className="w-5 h-5 rounded border-2 border-dashed border-rouge flex-shrink-0"
        aria-hidden
      />
      <input
        ref={inputRef}
        name="title"
        placeholder={`新增「${category}」任務（Enter 送出）`}
        autoComplete="off"
        className="flex-1 min-w-[10rem] bg-transparent border-b border-line focus:border-rouge text-sm px-1 py-1 outline-none"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            setOpen(false);
          }
        }}
      />
      <input
        name="dueDate"
        type="date"
        title="截止日（可選）"
        className="bg-transparent border border-line rounded px-2 py-1 text-xs text-ink-soft focus:border-rouge outline-none"
      />
      <button
        type="submit"
        disabled={pending}
        className="text-xs text-rouge hover:underline disabled:opacity-50"
      >
        {pending ? "新增中…" : "新增"}
      </button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="text-xs text-ink-soft hover:text-rouge"
      >
        取消
      </button>
    </form>
  );
}
