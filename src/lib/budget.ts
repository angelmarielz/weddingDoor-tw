import { prisma } from "@/lib/db";
import type { Prisma, PaymentStatus } from "@prisma/client";

export interface BudgetItemInput {
  vendor?: string;
  description: string;
  plannedAmount?: number;
  actualAmount?: number;
  depositAmount?: number;
  paymentDate?: Date | null;
  dueDate?: Date | null;
  status?: PaymentStatus;
  notes?: string;
}

export async function listBudgetCategories(projectId: string) {
  return prisma.budgetCategory.findMany({
    where: { projectId },
    orderBy: { sortOrder: "asc" },
    include: {
      items: { orderBy: { dueDate: "asc" } },
    },
  });
}

export async function createCategory(projectId: string, name: string) {
  const last = await prisma.budgetCategory.findFirst({
    where: { projectId },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });
  return prisma.budgetCategory.create({
    data: {
      projectId,
      name: name.trim(),
      sortOrder: (last?.sortOrder ?? 0) + 10,
    },
  });
}

export async function updateCategory(
  projectId: string,
  categoryId: string,
  data: { name?: string; plannedTotal?: number },
) {
  return prisma.budgetCategory.update({
    where: { id: categoryId, projectId },
    data: {
      ...(data.name !== undefined && { name: data.name.trim() }),
      ...(data.plannedTotal !== undefined && { plannedTotal: data.plannedTotal }),
    },
  });
}

export async function deleteCategory(projectId: string, categoryId: string) {
  return prisma.budgetCategory.delete({ where: { id: categoryId, projectId } });
}

export async function createItem(
  projectId: string,
  categoryId: string,
  input: BudgetItemInput,
) {
  const cat = await prisma.budgetCategory.findFirst({
    where: { id: categoryId, projectId },
    select: { id: true },
  });
  if (!cat) throw new Error("category_not_found");

  return prisma.budgetItem.create({
    data: {
      categoryId,
      vendor: input.vendor?.trim() || null,
      description: input.description.trim() || "未命名項目",
      plannedAmount: input.plannedAmount ?? 0,
      actualAmount: input.actualAmount ?? 0,
      depositAmount: input.depositAmount ?? 0,
      paymentDate: input.paymentDate ?? null,
      dueDate: input.dueDate ?? null,
      status: input.status ?? "PLANNED",
      notes: input.notes?.trim() || null,
    },
  });
}

export async function updateItem(
  projectId: string,
  itemId: string,
  patch: Partial<BudgetItemInput>,
) {
  const existing = await prisma.budgetItem.findFirst({
    where: { id: itemId, category: { projectId } },
    select: { id: true },
  });
  if (!existing) throw new Error("item_not_found");
  const data: Prisma.BudgetItemUpdateInput = {};
  if (patch.vendor !== undefined) data.vendor = patch.vendor?.trim() || null;
  if (patch.description !== undefined) data.description = patch.description.trim();
  if (patch.plannedAmount !== undefined) data.plannedAmount = patch.plannedAmount;
  if (patch.actualAmount !== undefined) data.actualAmount = patch.actualAmount;
  if (patch.depositAmount !== undefined) data.depositAmount = patch.depositAmount;
  if (patch.paymentDate !== undefined) data.paymentDate = patch.paymentDate;
  if (patch.dueDate !== undefined) data.dueDate = patch.dueDate;
  if (patch.status !== undefined) data.status = patch.status;
  if (patch.notes !== undefined) data.notes = patch.notes?.trim() || null;
  return prisma.budgetItem.update({ where: { id: itemId }, data });
}

export async function deleteItem(projectId: string, itemId: string) {
  const existing = await prisma.budgetItem.findFirst({
    where: { id: itemId, category: { projectId } },
    select: { id: true },
  });
  if (!existing) throw new Error("item_not_found");
  return prisma.budgetItem.delete({ where: { id: itemId } });
}

export interface BudgetSummary {
  plannedTotal: number;
  actualTotal: number;
  depositTotal: number;
  outstandingTotal: number;
}

export async function summarizeBudget(projectId: string): Promise<BudgetSummary> {
  const items = await prisma.budgetItem.findMany({
    where: { category: { projectId } },
    select: { plannedAmount: true, actualAmount: true, depositAmount: true },
  });
  let plannedTotal = 0,
    actualTotal = 0,
    depositTotal = 0;
  for (const i of items) {
    plannedTotal += i.plannedAmount;
    actualTotal += i.actualAmount;
    depositTotal += i.depositAmount;
  }
  return {
    plannedTotal,
    actualTotal,
    depositTotal,
    outstandingTotal: Math.max(plannedTotal - actualTotal, 0),
  };
}
