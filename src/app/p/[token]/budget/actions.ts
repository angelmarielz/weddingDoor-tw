"use server";

import { revalidatePath } from "next/cache";
import { requireProjectByEditToken as requireEdit } from "@/lib/project";
import {
  createCategory,
  createItem,
  deleteCategory,
  deleteItem,
  updateCategory,
  updateItem,
} from "@/lib/budget";
import type { PaymentStatus } from "@prisma/client";

function num(v: FormDataEntryValue | null) {
  if (v == null || v === "") return 0;
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0;
}
function dateOrNull(v: FormDataEntryValue | null) {
  const s = String(v ?? "").trim();
  if (!s) return null;
  const d = new Date(s);
  return Number.isFinite(d.getTime()) ? d : null;
}
function status(v: FormDataEntryValue | null): PaymentStatus {
  const s = String(v ?? "PLANNED") as PaymentStatus;
  return s;
}

export async function addCategoryAction(token: string, fd: FormData) {
  const p = await requireEdit(token);
  const name = String(fd.get("name") ?? "").trim();
  if (!name) return;
  await createCategory(p.id, name);
  revalidatePath(`/p/${token}/budget`);
  revalidatePath(`/p/${token}`);
}

export async function deleteCategoryAction(token: string, categoryId: string) {
  const p = await requireEdit(token);
  await deleteCategory(p.id, categoryId);
  revalidatePath(`/p/${token}/budget`);
  revalidatePath(`/p/${token}`);
}

export async function renameCategoryAction(
  token: string,
  categoryId: string,
  fd: FormData,
) {
  const p = await requireEdit(token);
  await updateCategory(p.id, categoryId, {
    name: String(fd.get("name") ?? ""),
  });
  revalidatePath(`/p/${token}/budget`);
  revalidatePath(`/p/${token}`);
}

export async function addItemAction(
  token: string,
  categoryId: string,
  fd: FormData,
) {
  const p = await requireEdit(token);
  await createItem(p.id, categoryId, {
    description: String(fd.get("description") ?? ""),
    vendor: String(fd.get("vendor") ?? ""),
    plannedAmount: num(fd.get("plannedAmount")),
    actualAmount: num(fd.get("actualAmount")),
    depositAmount: num(fd.get("depositAmount")),
    dueDate: dateOrNull(fd.get("dueDate")),
    paymentDate: dateOrNull(fd.get("paymentDate")),
    status: status(fd.get("status")),
    notes: String(fd.get("notes") ?? ""),
  });
  revalidatePath(`/p/${token}/budget`);
  revalidatePath(`/p/${token}`);
}

export async function updateItemAction(
  token: string,
  itemId: string,
  fd: FormData,
) {
  const p = await requireEdit(token);
  const patch: Record<string, unknown> = {};
  if (fd.has("description")) patch.description = String(fd.get("description"));
  if (fd.has("vendor")) patch.vendor = String(fd.get("vendor"));
  if (fd.has("plannedAmount"))
    patch.plannedAmount = num(fd.get("plannedAmount"));
  if (fd.has("actualAmount"))
    patch.actualAmount = num(fd.get("actualAmount"));
  if (fd.has("depositAmount"))
    patch.depositAmount = num(fd.get("depositAmount"));
  if (fd.has("dueDate")) patch.dueDate = dateOrNull(fd.get("dueDate"));
  if (fd.has("paymentDate"))
    patch.paymentDate = dateOrNull(fd.get("paymentDate"));
  if (fd.has("status")) patch.status = status(fd.get("status"));
  if (fd.has("notes")) patch.notes = String(fd.get("notes"));
  await updateItem(p.id, itemId, patch);
  revalidatePath(`/p/${token}/budget`);
  revalidatePath(`/p/${token}`);
}

export async function deleteItemAction(token: string, itemId: string) {
  const p = await requireEdit(token);
  await deleteItem(p.id, itemId);
  revalidatePath(`/p/${token}/budget`);
  revalidatePath(`/p/${token}`);
}
