"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { notifyProject } from "@/lib/realtime";
import {
  assignSeat,
  autoLayoutTables,
  createTable,
  deleteTable,
  moveTable,
  renameTable,
} from "@/lib/seating";
import type { TableShape } from "@prisma/client";

async function req(token: string) {
  const p = await findProjectByEditToken(token);
  if (!p) redirect("/");
  return p;
}

function parseShape(v: FormDataEntryValue | null): TableShape {
  const s = String(v ?? "ROUND") as TableShape;
  return s;
}
function parseCap(v: FormDataEntryValue | null): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return 10;
  return Math.max(1, Math.min(30, Math.trunc(n)));
}

export async function addTableAction(
  token: string,
  chartId: string,
  fd: FormData,
) {
  const p = await req(token);
  const label = String(fd.get("label") ?? "").trim();
  if (!label) return;
  await createTable(p.id, chartId, {
    label,
    shape: parseShape(fd.get("shape")),
    capacity: parseCap(fd.get("capacity")),
  });
  revalidatePath(`/p/${token}/seating`);
  notifyProject(p.id, "seating");
}

export async function deleteTableAction(
  token: string,
  chartId: string,
  tableId: string,
) {
  const p = await req(token);
  await deleteTable(p.id, chartId, tableId);
  revalidatePath(`/p/${token}/seating`);
  notifyProject(p.id, "seating");
}

export async function updateTableAction(
  token: string,
  tableId: string,
  fd: FormData,
) {
  const p = await req(token);
  await renameTable(p.id, tableId, {
    ...(fd.has("label") && { label: String(fd.get("label")) }),
    ...(fd.has("capacity") && { capacity: parseCap(fd.get("capacity")) }),
    ...(fd.has("shape") && { shape: parseShape(fd.get("shape")) }),
  });
  revalidatePath(`/p/${token}/seating`);
  notifyProject(p.id, "seating");
}

export async function assignSeatAction(
  token: string,
  seatId: string,
  guestId: string | null,
) {
  const p = await req(token);
  await assignSeat(p.id, seatId, guestId);
  revalidatePath(`/p/${token}/seating`);
  notifyProject(p.id, "seating");
}

export async function moveTableAction(
  token: string,
  tableId: string,
  x: number,
  y: number,
) {
  const p = await req(token);
  await moveTable(p.id, tableId, x, y);
  // Don't revalidate on every drag step — only notify so other clients can poll
  notifyProject(p.id, "seating");
  return { ok: true };
}

export async function autoLayoutAction(token: string, chartId: string) {
  const p = await req(token);
  await autoLayoutTables(p.id, chartId);
  revalidatePath(`/p/${token}/seating`);
  notifyProject(p.id, "seating");
}
