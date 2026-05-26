"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import type { TimelineEvent } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  deleteTimelineAction,
  insertTimelineAfterAction,
  reorderTimelineAction,
  updateTimelineAction,
} from "./actions";

type Scope = "LONG_TERM" | "DAY_OF";

/* ── 階段分組（依時間自動歸類） ─────────────────────────────────── */
type Phase = {
  key: string;
  label: string;
  hint: string;
  tone: "rouge" | "plum" | "gold" | "jade";
};

const PHASES: Phase[] = [
  { key: "prep",  label: "新人準備",     hint: "梳化、進場前準備", tone: "rouge" },
  { key: "fetch", label: "迎娶 / 文定", hint: "車隊出發 ~ 入男方家", tone: "plum"  },
  { key: "rite",  label: "儀式 / 拜別", hint: "拜祖先、敬茶、儀式",  tone: "gold"  },
  { key: "feast", label: "喜宴 / 入席", hint: "迎賓、進場、敬酒、送客", tone: "jade" },
  { key: "after", label: "其他 / 隔日", hint: "回門、Day-after",  tone: "plum"  },
];

/** 時間 → 階段。沒填時間的歸到「待安排」。 */
function bucketOf(time: string | null): string {
  if (!time) return "unset";
  const m = time.match(/(\d{1,2}):(\d{2})/);
  if (!m) return "unset";
  const h = Number(m[1]);
  if (h < 9) return "prep";
  if (h < 11) return "fetch";
  if (h < 14) return "rite";
  if (h < 22) return "feast";
  return "after";
}

const TONE_CLS: Record<Phase["tone"], { bar: string; chip: string; dot: string; ring: string }> = {
  rouge: { bar: "bg-rouge",  chip: "bg-rouge-soft text-rouge-deep",  dot: "bg-rouge",  ring: "ring-rouge/30"  },
  plum:  { bar: "bg-plum",   chip: "bg-plum-soft text-plum-deep",    dot: "bg-plum",   ring: "ring-plum/30"   },
  gold:  { bar: "bg-gold",   chip: "bg-gold-soft text-gold",         dot: "bg-gold",   ring: "ring-gold/30"   },
  jade:  { bar: "bg-jade",   chip: "bg-jade-soft text-jade",         dot: "bg-jade",   ring: "ring-jade/30"   },
};

/* ── 主容器 ────────────────────────────────────────────────────── */

export function TimelineEditor({
  token,
  scope,
  events: initialEvents,
}: {
  token: string;
  scope: Scope;
  events: TimelineEvent[];
}) {
  const [events, setEvents] = useState(initialEvents);
  const [insertAfter, setInsertAfter] = useState<string | "head" | null>(null);

  /* sync local state when server pushes new data (e.g. after revalidate) */
  useEffect(() => {
    setEvents(initialEvents);
  }, [initialEvents]);

  /* phase grouping */
  const groups = useMemo(() => {
    const map = new Map<string, TimelineEvent[]>();
    for (const ev of events) {
      const key = bucketOf(ev.time);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(ev);
    }
    // order: prep → fetch → rite → feast → after → unset
    const order = ["prep", "fetch", "rite", "feast", "after", "unset"];
    return order
      .filter((k) => map.has(k))
      .map((k) => ({ phase: PHASES.find((p) => p.key === k), key: k, items: map.get(k)! }));
  }, [events]);

  const total = events.length;
  const totalDur = events.reduce((s, e) => s + (e.durationMin ?? 0), 0);

  /* 拖曳排序 */
  const draggingId = useRef<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [, startReorder] = useTransition();

  function handleDragStart(id: string) {
    draggingId.current = id;
  }
  function handleDragOver(id: string, e: React.DragEvent) {
    if (!draggingId.current || draggingId.current === id) return;
    e.preventDefault();
    setDragOverId(id);
  }
  function handleDrop(targetId: string) {
    const fromId = draggingId.current;
    draggingId.current = null;
    setDragOverId(null);
    if (!fromId || fromId === targetId) return;
    const next = [...events];
    const fromIdx = next.findIndex((e) => e.id === fromId);
    const toIdx = next.findIndex((e) => e.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setEvents(next);
    startReorder(async () => {
      await reorderTimelineAction(token, scope, next.map((e) => e.id));
    });
  }

  return (
    <div>
      {/* 統計列 */}
      <div className="card-soft p-4 mb-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <span className="font-semibold text-ink">當日總覽</span>
        <span className="text-ink-soft">
          <span className="text-rouge font-medium tabular-nums">{total}</span> 段流程
        </span>
        <span className="text-ink-soft">
          總時長{" "}
          <span className="text-ink font-medium tabular-nums">
            {Math.floor(totalDur / 60)} 小時 {totalDur % 60} 分
          </span>
        </span>
        <span className="text-ink-soft">
          階段{" "}
          <span className="text-ink font-medium tabular-nums">
            {groups.length}
          </span>
        </span>
        <div className="ml-auto flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
            列印當日流程
          </Button>
        </div>
      </div>

      {events.length === 0 && (
        <div className="card-soft p-8 text-center mb-6">
          <p className="text-ink-soft mb-4">還沒有任何流程段落。</p>
          <button
            type="button"
            onClick={() => setInsertAfter("head")}
            className="text-rouge hover:underline"
          >
            + 新增第一段
          </button>
        </div>
      )}

      {/* 階段群組 */}
      {groups.map(({ phase, key, items }, gi) => {
        const tone = phase ? TONE_CLS[phase.tone] : TONE_CLS.rouge;
        return (
          <section key={key} className="mb-10 last:mb-0">
            {/* 階段標題 */}
            <div className="flex items-center gap-3 mb-4">
              <span className={cn("inline-block w-1 h-6 rounded-full", tone.bar)} />
              <h3 className="font-serif text-xl text-ink">
                {phase?.label ?? "待安排（未設定時間）"}
              </h3>
              <span className="text-xs text-ink-mute">
                {phase?.hint ?? "尚未排入時程"}
              </span>
              <span className="ml-auto text-xs text-ink-soft tabular-nums">
                {items.length} 段 ・{" "}
                {items.reduce((s, e) => s + (e.durationMin ?? 0), 0)} 分
              </span>
            </div>

            {/* 段落清單 */}
            <ol className="relative pl-4 ml-1 border-l border-line-soft space-y-3">
              {items.map((ev, i) => (
                <li key={ev.id}>
                  <Row
                    token={token}
                    scope={scope}
                    event={ev}
                    tone={phase?.tone ?? "rouge"}
                    onInsertBelow={() => setInsertAfter(ev.id)}
                    dragging={dragOverId === ev.id}
                    onDragStart={() => handleDragStart(ev.id)}
                    onDragOver={(e) => handleDragOver(ev.id, e)}
                    onDrop={() => handleDrop(ev.id)}
                  />
                  {/* 在這段下面插入新段落表單 */}
                  {insertAfter === ev.id && (
                    <div className="mt-3 ml-9">
                      <InsertForm
                        token={token}
                        scope={scope}
                        afterId={ev.id}
                        onDone={() => setInsertAfter(null)}
                      />
                    </div>
                  )}
                </li>
              ))}
              {/* group footer: hover gap to add at end of group */}
              <li>
                <InsertGap
                  active={insertAfter === items[items.length - 1]?.id ? false : false}
                  onClick={() =>
                    setInsertAfter(items[items.length - 1]?.id ?? "head")
                  }
                />
              </li>
            </ol>

            {/* head-insert form: only show when adding before everything */}
            {gi === 0 && insertAfter === "head" && (
              <div className="mt-3 ml-9">
                <InsertForm
                  token={token}
                  scope={scope}
                  afterId={null}
                  onDone={() => setInsertAfter(null)}
                />
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function prevRef<T>(_a: T, _b: T): T {
  // legacy helper, currently unused but kept to avoid accidental hook re-orderings
  return _a;
}
void prevRef;

/* ── 單行（可 inline 編輯） ──────────────────────────────────── */

function Row({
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

/* ── 插入間隙（hover 顯示）─────────────────────────────────── */

function InsertGap({ onClick, active }: { onClick: () => void; active: boolean }) {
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

/* ── Inline 編輯欄位 ──────────────────────────────────────── */

function InlineText({
  value,
  placeholder,
  className,
  inputClassName,
  onSave,
  multiline = false,
  prefix,
  suffix,
  required = false,
  numeric = false,
}: {
  value: string;
  placeholder: string;
  className?: string;
  inputClassName?: string;
  onSave: (next: string | null) => void;
  multiline?: boolean;
  prefix?: string;
  suffix?: string;
  required?: boolean;
  numeric?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  function commit() {
    setEditing(false);
    const trimmed = draft.trim();
    if (required && !trimmed) {
      setDraft(value);
      return;
    }
    if (trimmed === value) return;
    onSave(trimmed || null);
  }
  function cancel() {
    setEditing(false);
    setDraft(value);
  }

  if (editing) {
    const props = {
      autoFocus: true,
      value: draft,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setDraft(e.target.value),
      onBlur: commit,
      onKeyDown: (
        e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => {
        if (e.key === "Enter" && !multiline) {
          e.preventDefault();
          commit();
        }
        if (e.key === "Escape") {
          e.preventDefault();
          cancel();
        }
      },
      className: cn(
        "bg-paper-deep/40 border border-line rounded px-1.5 py-0.5 outline-none focus:border-rouge",
        inputClassName ?? "w-full",
      ),
      placeholder,
      ...(numeric && { type: "number", min: 0 }),
    };
    return multiline ? (
      <textarea rows={2} {...(props as object)} />
    ) : (
      <input {...(props as object)} />
    );
  }

  const hasValue = value != null && value !== "";
  return (
    <span
      onClick={() => {
        setDraft(value);
        setEditing(true);
      }}
      className={cn(
        "cursor-text rounded hover:bg-paper-deep/30 transition-colors",
        !hasValue && "text-ink-mute italic",
        className,
      )}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          setDraft(value);
          setEditing(true);
        }
      }}
    >
      {hasValue ? (
        <>
          {prefix}
          {value}
          {suffix}
        </>
      ) : (
        placeholder
      )}
    </span>
  );
}

/* ── 在某段下方插入新段落（表單） ─────────────────────────── */

function InsertForm({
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
