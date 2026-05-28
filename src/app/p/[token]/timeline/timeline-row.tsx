"use client";

import { useTransition, type FormEvent } from "react";

import type { TimelineEvent } from "@prisma/client";

import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";

import { deleteTimelineAction, insertTimelineAfterAction, updateTimelineAction } from "./actions";

import { TONE_CLS, type Phase } from "./timeline-types";

import { InlineText } from "./timeline-inline-text";

type Scope = "LONG_TERM" | "DAY_OF";

export function Row({
  token,
  event,
  tone,
  onInsertBelow,
  dragging,
  onDragStart,
  onDragOver,
  onDrop,
}: {
  token: string;
  scope: Scope;
  event: TimelineEvent;
  tone: Phase["tone"];
  onInsertBelow: () => void;
  dragging: boolean;
  onDragStart: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: () => void;
}) {
  const t = TONE_CLS[tone];
  const [pending, start] = useTransition();

  function save(field: string, value: string | null) {
    const fd = new FormData();
    fd.set(field, value ?? "");
    start(async () => {
      await updateTimelineAction(token, event.id, fd);
    });
  }

  function saveDuration(value: string) {
    const fd = new FormData();
    fd.set("durationMin", value);
    start(async () => {
      await updateTimelineAction(token, event.id, fd);
    });
  }

  function remove() {
    if (!confirm(`刪除「${event.title}」？`)) return;
    start(async () => {
      await deleteTimelineAction(token, event.id);
    });
  }

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={cn(
        "group relative -ml-[1.4rem]",
        pending && "opacity-60",
      )}
    >
      {/* dot on rail */}
      <span
        className={cn(
          "absolute left-[0.55rem] top-[1.05rem] w-2.5 h-2.5 rounded-full ring-4",
          t.dot,
          t.ring,
        )}
        aria-hidden
      />
      <div
        className={cn(
          "ml-9 card-soft p-4 transition-all",
          dragging && "ring-2 ring-rouge/40",
        )}
      >
        <div className="flex gap-4">
          {/* 時間 / 時長 */}
          <div className="flex flex-col items-end min-w-[5rem] pt-0.5">
            <InlineText
              value={event.time ?? ""}
              placeholder="—:—"
              className="font-mono text-[15px] font-semibold text-rouge tabular-nums"
              onSave={(v) => save("time", v)}
              inputClassName="font-mono text-[15px] text-right w-[4.5rem]"
            />
            <InlineText
              value={event.durationMin != null ? String(event.durationMin) : ""}
              placeholder="0 分"
              suffix=" 分"
              className="text-[11px] text-ink-soft tabular-nums mt-1"
              onSave={(v) => saveDuration(v ?? "")}
              inputClassName="text-[11px] text-right w-[3rem]"
              numeric
            />
          </div>

          {/* 主內容 */}
          <div className="flex-1 min-w-0">
            <InlineText
              value={event.title}
              placeholder="段落名稱…"
              className="font-semibold text-ink leading-snug"
              onSave={(v) => save("title", v)}
              required
            />
            <InlineText
              value={event.description ?? ""}
              placeholder="+ 加備註"
              className="block text-sm text-ink-soft mt-1.5 leading-relaxed"
              onSave={(v) => save("description", v)}
              multiline
            />
            <InlineText
              value={event.location ?? ""}
              placeholder="+ 加地點"
              className="inline-block text-xs text-ink-soft mt-1.5"
              prefix="📍 "
              onSave={(v) => save("location", v)}
            />
          </div>

          {/* 操作 */}
          <div className="flex flex-col items-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={onInsertBelow}
              className="text-[11px] text-ink-soft hover:text-rouge"
              title="在下方插入新段落"
            >
              + 插入
            </button>
            <button
              type="button"
              onClick={remove}
              className="text-[11px] text-ink-soft hover:text-rouge"
              title="刪除這段"
            >
              刪除
            </button>
            <span
              className="text-ink-mute text-[14px] cursor-grab select-none"
              title="拖曳排序"
              aria-hidden
            >
              ⋮⋮
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function InsertGap({ onClick, active }: { onClick: () => void; active: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group/gap w-full -ml-[1.4rem] ml-9 flex items-center gap-2 py-1.5 text-[11px] text-ink-mute hover:text-rouge transition-colors",
        active && "text-rouge",
      )}
    >
      <span className="flex-1 h-px bg-line-soft group-hover/gap:bg-rouge/30" />
      <span>+ 新增段落</span>
      <span className="flex-1 h-px bg-line-soft group-hover/gap:bg-rouge/30" />
    </button>
  );
}

export function InsertForm({
  token,
  scope,
  afterId,
  onDone,
}: {
  token: string;
  scope: Scope;
  afterId: string | null;
  onDone: () => void;
}) {
  const [pending, start] = useTransition();

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    if (!String(fd.get("title") ?? "").trim()) return;
    start(async () => {
      await insertTimelineAfterAction(token, scope, afterId, fd);
      form.reset();
      onDone();
    });
  }

  return (
    <form
      onSubmit={submit}
      className="card-soft p-3 border-rouge/40 ring-1 ring-rouge/10 space-y-2"
    >
      <div className="grid grid-cols-12 gap-2">
        <input
          name="time"
          placeholder="13:20"
          className="col-span-3 sm:col-span-2 bg-paper-deep/40 border border-line rounded px-2 py-1.5 text-sm font-mono tabular-nums outline-none focus:border-rouge"
        />
        <input
          name="durationMin"
          type="number"
          min={0}
          placeholder="分"
          className="col-span-2 sm:col-span-1 bg-paper-deep/40 border border-line rounded px-2 py-1.5 text-sm tabular-nums outline-none focus:border-rouge"
        />
        <input
          name="title"
          required
          autoFocus
          placeholder="段落名稱（如：新娘進場）"
          className="col-span-7 sm:col-span-9 bg-paper-deep/40 border border-line rounded px-2 py-1.5 text-sm outline-none focus:border-rouge"
        />
      </div>
      <div className="grid grid-cols-12 gap-2">
        <input
          name="location"
          placeholder="地點（可選）"
          className="col-span-12 sm:col-span-4 bg-paper-deep/40 border border-line rounded px-2 py-1.5 text-xs outline-none focus:border-rouge"
        />
        <input
          name="description"
          placeholder="備註（負責人、注意事項…）"
          className="col-span-12 sm:col-span-8 bg-paper-deep/40 border border-line rounded px-2 py-1.5 text-xs outline-none focus:border-rouge"
        />
      </div>
      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="ghost" size="sm" onClick={onDone}>
          取消
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "新增中…" : "新增段落"}
        </Button>
      </div>
    </form>
  );
}
