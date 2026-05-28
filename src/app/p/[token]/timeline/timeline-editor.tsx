"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";

import type { TimelineEvent } from "@prisma/client";

import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";

import { reorderTimelineAction } from "./actions";

import { PHASES, TONE_CLS, bucketOf } from "./timeline-types";

import { InsertForm, InsertGap, Row } from "./timeline-row";

export type Scope = "LONG_TERM" | "DAY_OF";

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
