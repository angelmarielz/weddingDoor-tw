/**
 * Derive a flow chart of nodes + edges from an existing wedding project.
 *
 * Nodes are NOT stored in the DB — they're computed from existing models
 * (events, checklist, budget, members, vendors, timeline) so the flow stays
 * automatically in sync with the rest of the workspace.
 *
 * Only node POSITIONS are persisted (FlowNodePosition table) so users
 * can rearrange the canvas.
 */

import type {
  Project,
  WeddingEvent,
  ChecklistItem,
  BudgetCategory,
  BudgetItem,
  Member,
  TimelineEvent,
} from "@prisma/client";

export type FlowNodeKind =
  | "milestone"  // hexagonal: major events
  | "task"       // rectangle with checkbox: actionable todos
  | "decision"   // diamond: needs user choice
  | "budget"     // circle + amount
  | "person"     // circle avatar: vendor / family contact
  | "reminder";  // bell: system suggestion / sticky note

export type WdFlowNode = {
  id: string;
  kind: FlowNodeKind;
  label: string;
  /** Sub label below main text (e.g. category, status, amount). */
  sub?: string;
  /** Optional date / due date — used by auto-layout and calendar view. */
  date?: string | null;
  /** Done state for tasks (drives styling). */
  done?: boolean;
  /** Status for tasks (planned / in progress / done). */
  status?: "todo" | "doing" | "done";
  /** Saved position (when present, skip auto-layout for this node). */
  pos?: { x: number; y: number };
  /** Whether the user pinned this node. */
  pinned?: boolean;
  /** Raw source for debugging / right-side panel. */
  source: {
    type: "event" | "checklist" | "budget_cat" | "budget_item" | "member" | "vendor" | "timeline" | "reminder";
    id: string;
  };
  /** Accent colour. */
  tone: "rouge" | "plum" | "gold" | "jade" | "ink";
};

export type WdFlowEdge = {
  id: string;
  source: string;
  target: string;
  label?: string;
  kind?: "depends" | "relates";
};

export type WdFlow = {
  nodes: WdFlowNode[];
  edges: WdFlowEdge[];
};

type Sources = {
  project: Pick<Project, "id" | "partnerAName" | "partnerBName">;
  events: WeddingEvent[];
  checklist: ChecklistItem[];
  budgetCats: (BudgetCategory & { items: BudgetItem[] })[];
  members: Member[];
  timeline: TimelineEvent[];
  positions: { nodeKey: string; x: number; y: number; pinned: boolean }[];
};

/** Build the full flow from project sources. Pure function. */
export function buildFlow(s: Sources): WdFlow {
  const nodes: WdFlowNode[] = [];
  const edges: WdFlowEdge[] = [];
  const posMap = new Map(
    s.positions.map((p) => [p.nodeKey, { x: p.x, y: p.y, pinned: p.pinned }]),
  );

  function attachPos<T extends { id: string }>(
    node: WdFlowNode,
    _row: T | null = null,
  ): WdFlowNode {
    const saved = posMap.get(node.id);
    if (saved) {
      node.pos = { x: saved.x, y: saved.y };
      node.pinned = saved.pinned;
    }
    return node;
  }

  // ─── Milestones: wedding events ───
  const eventIdByType = new Map<string, string>();
  for (const ev of s.events) {
    const id = `event:${ev.id}`;
    eventIdByType.set(ev.type, id);
    nodes.push(
      attachPos(
        {
          id,
          kind: "milestone",
          label: ev.title || labelEvent(ev.type),
          sub: ev.date
            ? new Date(ev.date).toLocaleDateString("zh-TW", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
              })
            : "未定日期",
          date: ev.date ? ev.date.toISOString() : null,
          tone: eventTone(ev.type),
          source: { type: "event", id: ev.id },
        },
        ev,
      ),
    );
  }

  // Default dependency: ENGAGEMENT → WEDDING → RETURN
  const engagementId = eventIdByType.get("ENGAGEMENT");
  const weddingId = eventIdByType.get("WEDDING");
  const returnId = eventIdByType.get("RETURN");
  if (engagementId && weddingId) {
    edges.push({
      id: `e:${engagementId}-${weddingId}`,
      source: engagementId,
      target: weddingId,
      kind: "depends",
    });
  }
  if (weddingId && returnId) {
    edges.push({
      id: `e:${weddingId}-${returnId}`,
      source: weddingId,
      target: returnId,
      kind: "depends",
    });
  }

  // ─── Tasks: checklist items grouped by category ───
  // Each checklist item becomes a "task" node. Edges within the same
  // category connect items in sortOrder so the flow looks coherent.
  const byCategory = new Map<string, ChecklistItem[]>();
  for (const it of s.checklist) {
    const cat = it.category ?? "其他";
    if (!byCategory.has(cat)) byCategory.set(cat, []);
    byCategory.get(cat)!.push(it);
  }
  for (const [cat, items] of byCategory.entries()) {
    items.sort((a, b) => a.sortOrder - b.sortOrder);
    let prevId: string | null = null;
    for (const it of items) {
      const id = `checklist:${it.id}`;
      nodes.push(
        attachPos({
          id,
          kind: "task",
          label: it.title,
          sub: cat,
          done: it.done,
          status: it.done ? "done" : it.dueDate && new Date(it.dueDate) < new Date() ? "doing" : "todo",
          tone: it.done ? "jade" : categoryTone(cat),
          source: { type: "checklist", id: it.id },
        }),
      );
      if (prevId) {
        edges.push({
          id: `e:${prevId}-${id}`,
          source: prevId,
          target: id,
          kind: "depends",
        });
      }
      prevId = id;
    }
    // Connect end of category to the wedding milestone if available
    if (prevId && weddingId) {
      edges.push({
        id: `e:${prevId}-${weddingId}-anchor`,
        source: prevId,
        target: weddingId,
        kind: "relates",
      });
    }
  }

  // ─── Budget: one node per category showing planned total ───
  for (const cat of s.budgetCats) {
    const total = cat.items.reduce(
      (sum, i) => sum + (i.plannedAmount ?? 0),
      0,
    );
    if (total === 0) continue;
    const id = `budget_cat:${cat.id}`;
    nodes.push(
      attachPos({
        id,
        kind: "budget",
        label: cat.name,
        sub: `NT$ ${formatThousand(total)}`,
        tone: "gold",
        source: { type: "budget_cat", id: cat.id },
      }),
    );
  }

  // ─── People: members / planned vendor contacts ───
  for (const m of s.members) {
    if (m.role === "OWNER") continue; // skip self
    const id = `member:${m.id}`;
    nodes.push(
      attachPos({
        id,
        kind: "person",
        label: m.name,
        sub: roleLabel(m.role),
        tone: "plum",
        source: { type: "member", id: m.id },
      }),
    );
  }

  // ─── Day-of timeline reminder ───
  if (s.timeline.length > 0 && weddingId) {
    const id = `reminder:timeline-${s.timeline.length}`;
    nodes.push(
      attachPos({
        id,
        kind: "reminder",
        label: "婚禮當日流程",
        sub: `${s.timeline.length} 段，已排好`,
        tone: "rouge",
        source: { type: "timeline", id: "summary" },
      }),
    );
    edges.push({
      id: `e:${weddingId}-${id}`,
      source: weddingId,
      target: id,
      kind: "relates",
    });
  }

  return { nodes, edges };
}

/* ─── Helpers ─────────────────────────────────────────────── */

function labelEvent(t: string): string {
  return (
    {
      PROPOSAL: "提親",
      ENGAGEMENT: "訂婚",
      TEA: "茶會",
      WEDDING: "結婚 / 喜宴",
      REHEARSAL: "彩排",
      RETURN: "歸寧",
      OTHER: "其他",
    } as Record<string, string>
  )[t] || t;
}

function eventTone(t: string): WdFlowNode["tone"] {
  return (
    {
      ENGAGEMENT: "plum",
      WEDDING: "rouge",
      RETURN: "jade",
      TEA: "gold",
      REHEARSAL: "gold",
      PROPOSAL: "plum",
      OTHER: "ink",
    } as Record<string, WdFlowNode["tone"]>
  )[t] || "rouge";
}

function categoryTone(cat: string): WdFlowNode["tone"] {
  if (cat.includes("場地") || cat.includes("婚宴")) return "rouge";
  if (cat.includes("婚紗") || cat.includes("攝影")) return "plum";
  if (cat.includes("預算") || cat.includes("禮金") || cat.includes("聘金")) return "gold";
  if (cat.includes("賓客") || cat.includes("家族")) return "jade";
  return "ink";
}

function roleLabel(role: string): string {
  return (
    {
      OWNER: "主辦",
      EDITOR: "協作者",
      VIEWER: "瀏覽者",
    } as Record<string, string>
  )[role] || role;
}

function formatThousand(n: number): string {
  return n.toLocaleString("en-US");
}
