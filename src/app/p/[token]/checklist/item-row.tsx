"use client";

import { useTransition } from "react";
import type { ChecklistItem, Member } from "@prisma/client";
import { cn, formatDateTW } from "@/lib/utils";
import {
  classifyItem,
  describeDaysUntil,
  type Classified,
} from "@/lib/checklist-phase";
import {
  assignChecklistAction,
  deleteChecklistAction,
  toggleChecklistAction,
} from "./actions";
import { AssignChip } from "./assign-chip";

type Item = ChecklistItem & { assignee: Member | null };

export function ItemRow({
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
