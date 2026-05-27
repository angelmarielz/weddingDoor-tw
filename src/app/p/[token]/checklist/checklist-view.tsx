"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import type { ChecklistItem, Member } from "@prisma/client";
import { cn, formatDateTW } from "@/lib/utils";
import {
  classifyItem,
  describeDaysUntil,
  formatTarget,
  groupByPhase,
  PHASES,
  type Classified,
  type PhaseMeta,
} from "@/lib/checklist-phase";
import {
  addChecklistAction,
  assignChecklistAction,
  deleteChecklistAction,
  toggleChecklistAction,
} from "./actions";

type Item = ChecklistItem & { assignee: Member | null };

const PHASE_BG: Record<PhaseMeta["tone"], string> = {
  rouge: "border-l-rouge bg-rouge/[0.04]",
  plum: "border-l-plum bg-plum/[0.04]",
  gold: "border-l-gold bg-gold/[0.05]",
  jade: "border-l-jade bg-jade/[0.04]",
  ink: "border-l-line bg-paper-deep/30",
};

const PHASE_DOT: Record<PhaseMeta["tone"], string> = {
  rouge: "text-rouge",
  plum: "text-plum",
  gold: "text-gold-deep",
  jade: "text-jade",
  ink: "text-ink-soft",
};

export function ChecklistView({
  token,
  items,
  weddingDate,
  partnerA,
  partnerB,
}: {
  token: string;
  items: Item[];
  weddingDate: Date | null;
  partnerA: string | null;
  partnerB: string | null;
}) {
  const grouped = useMemo(
    () => groupByPhase(items, weddingDate ?? null),
    [items, weddingDate],
  );

  // Summary band: how many items in each non-done bucket
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const g of grouped) map.set(g.phase.key, g.items.length);
    return map;
  }, [grouped]);

  return (
    <div className="space-y-6">
      {weddingDate && (
        <PhaseSummary
          counts={counts}
          weddingDate={weddingDate}
        />
      )}
      {grouped.map(({ phase, items: list }) => (
        <PhaseSection
          key={phase.key}
          phase={phase}
          items={list}
          weddingDate={weddingDate}
          token={token}
          partnerA={partnerA}
          partnerB={partnerB}
        />
      ))}
      {grouped.length === 0 && (
        <p className="text-sm text-ink-soft text-center py-8">尚無任務，從上方新增看看。</p>
      )}
    </div>
  );
}

function PhaseSummary({
  counts,
  weddingDate,
}: {
  counts: Map<string, number>;
  weddingDate: Date;
}) {
  const today = new Date();
  const daysToWedding = Math.max(
    0,
    Math.round(
      (new Date(weddingDate).setHours(0, 0, 0, 0) -
        new Date(today).setHours(0, 0, 0, 0)) /
        (24 * 60 * 60 * 1000),
    ),
  );
  return (
    <div className="card-soft p-4">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
        <div className="text-sm">
          距離結婚日 <strong className="text-rouge">{daysToWedding}</strong> 天
          <span className="text-ink-soft"> · {formatTarget(weddingDate)}</span>
        </div>
        <p className="text-xs text-ink-soft">
          系統依結婚日反推建議完成時間，前後呼應流程圖節點顏色。
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {PHASES.filter((p) => p.key !== "unscheduled" && p.key !== "done").map(
          (p) => (
            <div
              key={p.key}
              className={cn(
                "rounded-md px-2.5 py-1.5 border-l-2 text-[12.5px] flex items-center justify-between gap-2",
                PHASE_BG[p.tone],
              )}
            >
              <span className="truncate">
                <span className="mr-1">{p.icon}</span>
                <span>{shortPhase(p.key)}</span>
              </span>
              <span className="font-semibold tabular-nums">
                {counts.get(p.key) ?? 0}
              </span>
            </div>
          ),
        )}
      </div>
    </div>
  );
}

function shortPhase(k: string): string {
  switch (k) {
    case "overdue":
      return "逾期";
    case "imminent":
      return "這週";
    case "near":
      return "近期";
    case "mid":
      return "中期";
    case "far":
      return "遠期";
  }
  return k;
}

function PhaseSection({
  phase,
  items,
  weddingDate,
  token,
  partnerA,
  partnerB,
}: {
  phase: PhaseMeta;
  items: (Item & { _phase: Classified })[];
  weddingDate: Date | null;
  token: string;
  partnerA: string | null;
  partnerB: string | null;
}) {
  // Inside a phase, sub-group by category, preserving first-seen order
  const byCategory = new Map<string, (Item & { _phase: Classified })[]>();
  for (const it of items) {
    const cat = it.category ?? "其他";
    if (!byCategory.has(cat)) byCategory.set(cat, []);
    byCategory.get(cat)!.push(it);
  }

  return (
    <section
      className={cn(
        "rounded-lg border border-line bg-paper border-l-4 p-5",
        PHASE_BG[phase.tone],
      )}
    >
      <div className="flex items-baseline justify-between flex-wrap gap-2 mb-3">
        <h3
          className={cn(
            "font-semibold flex items-center gap-2",
            PHASE_DOT[phase.tone],
          )}
        >
          <span aria-hidden>{phase.icon}</span>
          <span>{phase.label}</span>
          <span className="text-xs text-ink-soft font-normal">
            ({items.filter((i) => i.done).length}/{items.length})
          </span>
        </h3>
        <p className="text-[11.5px] text-ink-soft">{phase.sub}</p>
      </div>

      <div className="space-y-4">
        {Array.from(byCategory.entries()).map(([cat, list]) => (
          <div key={cat}>
            <h4 className="text-[11.5px] uppercase tracking-wider text-ink-mute mb-1.5">
              {cat}
            </h4>
            <ul className="space-y-1.5">
              {list.map((it) => (
                <ItemRow
                  key={it.id}
                  token={token}
                  item={it}
                  weddingDate={weddingDate}
                  partnerA={partnerA}
                  partnerB={partnerB}
                />
              ))}
            </ul>
            <QuickAdd token={token} category={cat} />
          </div>
        ))}
      </div>
    </section>
  );
}

function ItemRow({
  token,
  item,
  weddingDate,
  partnerA,
  partnerB,
}: {
  token: string;
  item: Item & { _phase?: Classified };
  weddingDate: Date | null;
  partnerA: string | null;
  partnerB: string | null;
}) {
  const [pending, start] = useTransition();

  const classified = item._phase ?? classifyItem(item, weddingDate ?? null);
  const { phase, targetDate, targetIsExplicit, daysUntil } = classified;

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
  function assign(value: string | null) {
    start(async () => {
      await assignChecklistAction(token, item.id, value);
    });
  }

  const showTarget =
    !item.done && targetDate && (targetIsExplicit || phase !== "unscheduled");
  const targetClass =
    phase === "overdue"
      ? "text-rouge"
      : phase === "imminent"
        ? "text-rouge"
        : phase === "near"
          ? "text-gold-deep"
          : "text-ink-soft";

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
        {showTarget && (
          <div className={cn("text-xs mt-0.5 flex items-center gap-1.5 flex-wrap", targetClass)}>
            <span>
              {targetIsExplicit ? "截止" : "建議"}：{formatDateTW(targetDate)}
            </span>
            {daysUntil !== null && (
              <span className="text-ink-soft">· {describeDaysUntil(daysUntil)}</span>
            )}
            {!targetIsExplicit && (
              <span className="text-[10px] text-ink-mute italic">系統建議</span>
            )}
          </div>
        )}
        {/* 雙人挑戰 assign chips — appear on hover or when assigned */}
        <div
          className={cn(
            "mt-1 flex items-center gap-1 flex-wrap",
            item.assignedTo
              ? "opacity-100"
              : "opacity-0 group-hover:opacity-100 transition-opacity",
          )}
        >
          <AssignChip
            label="我"
            value="partnerA"
            current={item.assignedTo}
            disabled={pending}
            onClick={() => assign(item.assignedTo === "partnerA" ? null : "partnerA")}
            shortLabel={partnerA ?? "新娘"}
          />
          <AssignChip
            label="對方"
            value="partnerB"
            current={item.assignedTo}
            disabled={pending}
            onClick={() => assign(item.assignedTo === "partnerB" ? null : "partnerB")}
            shortLabel={partnerB ?? "新郎"}
          />
          <AssignChip
            label="兩人一起"
            value="both"
            current={item.assignedTo}
            disabled={pending}
            onClick={() => assign(item.assignedTo === "both" ? null : "both")}
            shortLabel="兩人一起"
          />
          {item.isMilestone && (
            <span
              title="完成時會自動解鎖里程碑成就卡"
              className="text-[10px] text-gold ml-1"
              aria-label="里程碑任務"
            >
              ✦ 里程碑
            </span>
          )}
        </div>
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

/* ─── Couple-mode assign chip ────────────────────────────── */

function AssignChip({
  label,
  shortLabel,
  value,
  current,
  disabled,
  onClick,
}: {
  label: string;
  shortLabel: string;
  value: "partnerA" | "partnerB" | "both";
  current: string | null;
  disabled: boolean;
  onClick: () => void;
}) {
  const active = current === value;
  const toneClass =
    value === "both"
      ? "bg-rouge-tint border-rouge/40 text-rouge-deep"
      : value === "partnerA"
        ? "bg-plum-soft/70 border-plum/40 text-plum-deep"
        : "bg-jade-soft/70 border-jade/40 text-jade";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={shortLabel + (active ? "（已指派）" : "")}
      className={
        "text-[10.5px] px-1.5 py-0.5 rounded-full border transition-all " +
        (active
          ? toneClass + " ring-1 ring-current/30"
          : "border-line-soft text-ink-mute bg-white/60 hover:border-rouge/30 hover:text-rouge-deep")
      }
    >
      {active ? shortLabel : label}
    </button>
  );
}
