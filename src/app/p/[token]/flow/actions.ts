"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { findProjectByEditToken } from "@/lib/project";
import {
  createChecklistItem,
  toggleChecklist,
} from "@/lib/schedule";
import {
  buildSnapshot,
  detectNewlyUnlocked,
  achievementToCardData,
} from "@/lib/achievements";
import {
  checklistItemToCard,
  unlockCard,
} from "@/lib/milestone-card";

async function req(token: string) {
  const p = await findProjectByEditToken(token);
  if (!p) redirect("/");
  return p;
}

/**
 * Save a single node's position. Called on drag-end. Marks the node as pinned
 * so subsequent auto-layouts don't move it.
 */
export async function saveNodePositionAction(
  token: string,
  nodeKey: string,
  x: number,
  y: number,
) {
  const p = await req(token);
  await prisma.flowNodePosition.upsert({
    where: { projectId_nodeKey: { projectId: p.id, nodeKey } },
    create: { projectId: p.id, nodeKey, x, y, pinned: true },
    update: { x, y, pinned: true },
  });
  revalidatePath(`/p/${token}/flow`);
}

/**
 * Save many positions in one call (used when applying auto-layout).
 * Doesn't set pinned (so we can re-run auto-layout cleanly).
 */
export async function saveLayoutAction(
  token: string,
  positions: { nodeKey: string; x: number; y: number }[],
) {
  const p = await req(token);
  await prisma.$transaction(
    positions.map((pos) =>
      prisma.flowNodePosition.upsert({
        where: { projectId_nodeKey: { projectId: p.id, nodeKey: pos.nodeKey } },
        create: {
          projectId: p.id,
          nodeKey: pos.nodeKey,
          x: pos.x,
          y: pos.y,
          pinned: false,
        },
        update: { x: pos.x, y: pos.y },
      }),
    ),
  );
  revalidatePath(`/p/${token}/flow`);
}

/**
 * Wipe all stored positions for this project so the next render falls back
 * to fresh auto-layout. Used by the "reset layout" button.
 */
export async function resetLayoutAction(token: string) {
  const p = await req(token);
  await prisma.flowNodePosition.deleteMany({ where: { projectId: p.id } });
  revalidatePath(`/p/${token}/flow`);
}

/** Set the user's preferred home view (flow / list / kanban / calendar). */
export async function setPreferredViewAction(
  token: string,
  view: "flow" | "list" | "kanban" | "calendar",
) {
  const p = await req(token);
  await prisma.project.update({
    where: { id: p.id },
    data: { preferredView: view },
  });
  revalidatePath(`/p/${token}`);
}

/* ─── Direct task editing from inside the flow chart ───────────────── */

/**
 * Toggle a checklist item's done state from a flow-chart node.
 *
 * Accepts the React-Flow `nodeId` (e.g. "checklist:cmpxxx") and figures out
 * which checklist row to update. Also runs the achievement detector +
 * milestone-card minter so card unlocks work the same as toggling on the
 * /checklist page.
 */
export async function toggleFlowTaskAction(
  token: string,
  nodeId: string,
  done: boolean,
) {
  if (!nodeId.startsWith("checklist:")) return { ok: false } as const;
  const itemId = nodeId.slice("checklist:".length);
  const p = await req(token);

  const itemsBefore = await prisma.checklistItem.findMany({
    where: { projectId: p.id },
    select: { done: true, category: true },
  });
  const before = buildSnapshot(itemsBefore);

  let updated;
  try {
    updated = await toggleChecklist(p.id, itemId, done);
  } catch {
    return { ok: false } as const;
  }

  if (done && updated.isMilestone) {
    await unlockCard(
      p.id,
      checklistItemToCard({
        id: updated.id,
        title: updated.title,
        category: updated.category,
        doneAt: updated.doneAt,
        assignedTo: updated.assignedTo,
      }),
    );
  }

  const itemsAfter = await prisma.checklistItem.findMany({
    where: { projectId: p.id },
    select: { done: true, category: true },
  });
  const after = buildSnapshot(itemsAfter);

  const unlocked = detectNewlyUnlocked(
    before,
    after,
    updated.category ?? null,
    done,
  );
  for (const ach of unlocked) {
    const data = achievementToCardData(ach);
    await unlockCard(p.id, { ...data, completedBy: "system" });
  }

  revalidatePath(`/p/${token}/flow`);
  revalidatePath(`/p/${token}/checklist`);
  revalidatePath(`/p/${token}`);
  if (unlocked.length > 0) revalidatePath(`/p/${token}/cards`);

  return { ok: true, unlocked: unlocked.map((u) => u.key) } as const;
}

/**
 * Create a fresh checklist item from the flow chart's 「新增任務」 button.
 * Returns the new node id so the canvas can scroll/focus it.
 */
export async function createFlowTaskAction(
  token: string,
  title: string,
  category: string | null,
) {
  const t = title.trim();
  if (!t) return { ok: false, error: "empty_title" } as const;
  const p = await req(token);
  const item = await createChecklistItem(p.id, {
    title: t,
    category: category?.trim() || "其他",
    description: "",
    dueDate: null,
  });
  revalidatePath(`/p/${token}/flow`);
  revalidatePath(`/p/${token}/checklist`);
  return { ok: true, nodeId: `checklist:${item.id}` } as const;
}

/**
 * Delete a checklist item that backs a flow-chart task node. We refuse to
 * delete event / budget / member / reminder nodes from the flow surface
 * because those have richer dedicated pages.
 */
export async function deleteFlowNodeAction(token: string, nodeId: string) {
  if (!nodeId.startsWith("checklist:")) return { ok: false, error: "not_deletable" } as const;
  const itemId = nodeId.slice("checklist:".length);
  const p = await req(token);
  await prisma.checklistItem.deleteMany({ where: { id: itemId, projectId: p.id } });
  // Also clear any saved position + any custom edges touching it
  await prisma.flowNodePosition.deleteMany({
    where: { projectId: p.id, nodeKey: nodeId },
  });
  await prisma.flowEdge.deleteMany({
    where: { projectId: p.id, OR: [{ source: nodeId }, { target: nodeId }] },
  });
  revalidatePath(`/p/${token}/flow`);
  revalidatePath(`/p/${token}/checklist`);
  return { ok: true } as const;
}

/* ─── Custom edges drawn by the user ───────────────────────────────── */

export async function createFlowEdgeAction(
  token: string,
  source: string,
  target: string,
) {
  if (source === target) return { ok: false, error: "self_loop" } as const;
  const p = await req(token);
  try {
    const edge = await prisma.flowEdge.upsert({
      where: { projectId_source_target: { projectId: p.id, source, target } },
      update: {},
      create: { projectId: p.id, source, target },
    });
    revalidatePath(`/p/${token}/flow`);
    return { ok: true, edgeId: edge.id } as const;
  } catch {
    return { ok: false, error: "create_failed" } as const;
  }
}

export async function deleteFlowEdgeAction(token: string, edgeId: string) {
  const p = await req(token);
  await prisma.flowEdge.deleteMany({ where: { id: edgeId, projectId: p.id } });
  revalidatePath(`/p/${token}/flow`);
  return { ok: true } as const;
}
