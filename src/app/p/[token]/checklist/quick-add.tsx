"use client";

import { useRef, useState, useTransition } from "react";
import { addChecklistAction } from "./actions";

/** 在某分類下方快速新增任務 */
export function QuickAdd({ token, category }: { token: string; category: string }) {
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
        className="mt-2 w-full flex items-center gap-2 py-1.5 text-xs text-ink-mute hover:text-rouge transition-colors group/add"
      >
        <span className="w-5 h-5 rounded border-2 border-dashed border-line group-hover/add:border-rouge flex items-center justify-center text-rouge">
          +
        </span>
        <span>新增「{category}」任務</span>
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
      className="mt-2 flex flex-wrap items-center gap-2"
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
