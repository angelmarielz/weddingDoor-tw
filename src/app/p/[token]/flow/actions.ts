"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { findProjectByEditToken } from "@/lib/project";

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
