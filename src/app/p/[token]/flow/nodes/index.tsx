"use client";

import { useState, useTransition } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { cn } from "@/lib/utils";
import type { WdFlowNode } from "@/lib/flow-builder";
import { useFlowEdit } from "../edit-context";

const TONE_CLS: Record<
  WdFlowNode["tone"],
  { bg: string; border: string; text: string; chip: string; ring: string }
> = {
  rouge: {
    bg: "bg-rouge-tint",
    border: "border-rouge",
    text: "text-rouge-deep",
    chip: "bg-rouge text-paper",
    ring: "ring-rouge/40",
  },
  plum: {
    bg: "bg-plum-soft",
    border: "border-plum",
    text: "text-plum-deep",
    chip: "bg-plum text-paper",
    ring: "ring-plum/40",
  },
  gold: {
    bg: "bg-gold-soft",
    border: "border-gold",
    text: "text-gold",
    chip: "bg-gold text-paper",
    ring: "ring-gold/40",
  },
  jade: {
    bg: "bg-jade-soft",
    border: "border-jade",
    text: "text-jade",
    chip: "bg-jade text-paper",
    ring: "ring-jade/40",
  },
  ink: {
    bg: "bg-paper-deep",
    border: "border-ink",
    text: "text-ink",
    chip: "bg-ink text-paper",
    ring: "ring-ink/30",
  },
};

const HANDLE_STYLE = {
  width: 8,
  height: 8,
  background: "#9c8a87",
  border: "1.5px solid #fff",
};

/* ─── 1. Milestone (六邊形 / 大圖示) ─── */
export function MilestoneNode(props: NodeProps<WdFlowNode>) {
  const t = TONE_CLS[props.data.tone];
  return (
    <div className="group relative">
      <Handle type="target" position={Position.Left} style={HANDLE_STYLE} />
      <div
        className={cn(
          "w-[200px] flex flex-col items-center gap-1 px-4 py-3 transition-shadow",
          "[clip-path:polygon(15%_0,85%_0,100%_50%,85%_100%,15%_100%,0_50%)]",
          t.bg,
          "ring-2 group-hover:ring-4",
          t.ring,
        )}
      >
        <div className="text-[9.5px] uppercase tracking-[0.22em] text-ink-mute">
          ✦ 里程碑
        </div>
        <div className={cn("font-serif text-base text-center leading-tight", t.text)}>
          {props.data.label}
        </div>
        {props.data.sub && (
          <div className="text-[10.5px] text-ink-soft tabular-nums">
            {props.data.sub}
          </div>
        )}
      </div>
      <Handle type="source" position={Position.Right} style={HANDLE_STYLE} />
    </div>
  );
}

/* ─── 2. Task (矩形 + checkbox) ─── */
export function TaskNode(props: NodeProps<WdFlowNode>) {
  const t = TONE_CLS[props.data.tone];
  const done = props.data.done;
  const { onToggleTask, onDeleteNode, editable } = useFlowEdit();
  const [pending, start] = useTransition();
  const [showActions, setShowActions] = useState(false);
  const isChecklistNode = props.data.source.type === "checklist";
  const interactive = editable && isChecklistNode && onToggleTask;

  function toggle(e: React.MouseEvent) {
    e.stopPropagation();
    if (!interactive) return;
    start(async () => {
      await onToggleTask!(props.id, !done);
    });
  }
  function remove(e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm(`刪除「${props.data.label}」？`)) return;
    start(async () => {
      await onDeleteNode?.(props.id);
    });
  }

  return (
    <div
      className="group relative"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <Handle type="target" position={Position.Left} style={HANDLE_STYLE} />
      <div
        className={cn(
          "w-[220px] rounded-xl border-2 bg-paper p-3 shadow-sm transition-all",
          "group-hover:shadow-md",
          done ? "opacity-60 border-jade-soft" : t.border,
          pending && "opacity-50",
        )}
      >
        <div className="flex items-start gap-2">
          <button
            type="button"
            onClick={toggle}
            disabled={!interactive || pending}
            aria-label={done ? "標記為未完成" : "標記為完成"}
            className={cn(
              "flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center mt-0.5 transition-all",
              done
                ? "bg-jade border-jade"
                : "border-line",
              interactive && "cursor-pointer hover:border-rouge hover:scale-110",
              !interactive && "cursor-default",
            )}
          >
            {done && (
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                <path
                  d="M2.5 6L5 8.5L9.5 3.5"
                  stroke="white"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
          <div className="flex-1 min-w-0">
            <div
              className={cn(
                "text-[13px] font-medium leading-snug text-ink",
                done && "line-through",
              )}
            >
              {props.data.label}
            </div>
            {props.data.sub && (
              <div className="text-[10.5px] text-ink-soft mt-0.5">
                {props.data.sub}
              </div>
            )}
          </div>
          {interactive && (showActions || pending) && (
            <button
              type="button"
              onClick={remove}
              disabled={pending}
              aria-label="刪除"
              title="刪除任務"
              className="flex-shrink-0 text-[12px] text-ink-mute hover:text-rouge transition-colors"
            >
              ✕
            </button>
          )}
        </div>
      </div>
      <Handle type="source" position={Position.Right} style={HANDLE_STYLE} />
    </div>
  );
}

/* ─── 3. Decision (菱形) ─── */
export function DecisionNode(props: NodeProps<WdFlowNode>) {
  const t = TONE_CLS[props.data.tone];
  return (
    <div className="group relative">
      <Handle type="target" position={Position.Left} style={HANDLE_STYLE} />
      <div
        className={cn(
          "w-[180px] aspect-square flex flex-col items-center justify-center px-4 transition-shadow ring-2 group-hover:ring-4",
          "[clip-path:polygon(50%_0,100%_50%,50%_100%,0_50%)]",
          t.bg,
          t.ring,
        )}
      >
        <div className="text-[9.5px] uppercase tracking-wider text-ink-mute mb-1">
          ❓ 決策
        </div>
        <div className={cn("font-medium text-[13px] text-center leading-tight", t.text)}>
          {props.data.label}
        </div>
        {props.data.sub && (
          <div className="text-[10.5px] text-ink-soft mt-1 text-center">
            {props.data.sub}
          </div>
        )}
      </div>
      <Handle type="source" position={Position.Right} style={HANDLE_STYLE} />
    </div>
  );
}

/* ─── 4. Budget (圓形 + 金額) ─── */
export function BudgetNode(props: NodeProps<WdFlowNode>) {
  const t = TONE_CLS[props.data.tone];
  return (
    <div className="group relative">
      <Handle type="target" position={Position.Left} style={HANDLE_STYLE} />
      <div
        className={cn(
          "w-[180px] h-[80px] rounded-2xl border-2 p-3 flex flex-col items-center justify-center transition-shadow group-hover:shadow-md",
          t.bg,
          t.border,
        )}
      >
        <div className="text-[9.5px] uppercase tracking-wider text-ink-mute leading-none mb-1">
          💰 預算
        </div>
        <div className={cn("text-[14px] font-medium leading-tight text-center", t.text)}>
          {props.data.label}
        </div>
        {props.data.sub && (
          <div className="text-[11.5px] font-semibold tabular-nums text-ink mt-1">
            {props.data.sub}
          </div>
        )}
      </div>
      <Handle type="source" position={Position.Right} style={HANDLE_STYLE} />
    </div>
  );
}

/* ─── 5. Person / vendor / contact (圓形頭像) ─── */
export function PersonNode(props: NodeProps<WdFlowNode>) {
  const t = TONE_CLS[props.data.tone];
  const initial = props.data.label.charAt(0);
  return (
    <div className="group relative">
      <Handle type="target" position={Position.Left} style={HANDLE_STYLE} />
      <div
        className={cn(
          "w-[160px] h-[80px] rounded-full border-2 px-3 py-2 flex items-center gap-2 bg-paper transition-shadow group-hover:shadow-md",
          t.border,
        )}
      >
        <div
          className={cn(
            "flex-shrink-0 w-10 h-10 rounded-full font-serif text-[16px] flex items-center justify-center",
            t.chip,
          )}
        >
          {initial}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[12.5px] font-medium text-ink leading-tight truncate">
            {props.data.label}
          </div>
          {props.data.sub && (
            <div className="text-[10.5px] text-ink-soft truncate">
              {props.data.sub}
            </div>
          )}
        </div>
      </div>
      <Handle type="source" position={Position.Right} style={HANDLE_STYLE} />
    </div>
  );
}

/* ─── 6. Reminder (鈴鐺 / sticky note) ─── */
export function ReminderNode(props: NodeProps<WdFlowNode>) {
  const t = TONE_CLS[props.data.tone];
  return (
    <div className="group relative">
      <Handle type="target" position={Position.Left} style={HANDLE_STYLE} />
      <div
        className={cn(
          "w-[200px] rounded-xl border-2 border-dashed p-3 transition-shadow group-hover:shadow-md",
          t.bg,
          t.border.replace("border-", "border-"),
        )}
      >
        <div className="flex items-start gap-2">
          <span className="text-[18px] leading-none flex-shrink-0" aria-hidden>
            🔔
          </span>
          <div className="flex-1 min-w-0">
            <div className={cn("text-[12.5px] font-medium leading-tight", t.text)}>
              {props.data.label}
            </div>
            {props.data.sub && (
              <div className="text-[10.5px] text-ink-soft mt-0.5">
                {props.data.sub}
              </div>
            )}
          </div>
        </div>
      </div>
      <Handle type="source" position={Position.Right} style={HANDLE_STYLE} />
    </div>
  );
}

/* ─── Single export map for ReactFlow's nodeTypes prop ─── */
export const FLOW_NODE_TYPES = {
  milestone: MilestoneNode,
  task: TaskNode,
  decision: DecisionNode,
  budget: BudgetNode,
  person: PersonNode,
  reminder: ReminderNode,
};
