import { prisma } from "@/lib/db";

export async function listChecklist(projectId: string) {
  return prisma.checklistItem.findMany({
    where: { projectId },
    orderBy: [{ done: "asc" }, { sortOrder: "asc" }],
    include: { assignee: true },
  });
}

export async function createChecklistItem(
  projectId: string,
  input: {
    title: string;
    category?: string;
    description?: string;
    dueDate?: Date | null;
  },
) {
  const last = await prisma.checklistItem.findFirst({
    where: { projectId },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });
  return prisma.checklistItem.create({
    data: {
      projectId,
      title: input.title.trim(),
      category: input.category?.trim() || null,
      description: input.description?.trim() || null,
      dueDate: input.dueDate ?? null,
      sortOrder: (last?.sortOrder ?? 0) + 10,
    },
  });
}

export async function toggleChecklist(
  projectId: string,
  itemId: string,
  done: boolean,
) {
  return prisma.checklistItem.update({
    where: { id: itemId, projectId },
    data: { done, doneAt: done ? new Date() : null },
  });
}

/** Set the partner tag on a checklist item ("partnerA" | "partnerB" | "both" | null). */
export async function assignChecklistItem(
  projectId: string,
  itemId: string,
  assignedTo: string | null,
) {
  return prisma.checklistItem.update({
    where: { id: itemId, projectId },
    data: { assignedTo },
  });
}

export async function updateChecklistItem(
  projectId: string,
  itemId: string,
  data: {
    title?: string;
    category?: string;
    description?: string;
    dueDate?: Date | null;
  },
) {
  return prisma.checklistItem.update({
    where: { id: itemId, projectId },
    data: {
      ...(data.title !== undefined && { title: data.title.trim() }),
      ...(data.category !== undefined && { category: data.category?.trim() || null }),
      ...(data.description !== undefined && {
        description: data.description?.trim() || null,
      }),
      ...(data.dueDate !== undefined && { dueDate: data.dueDate }),
    },
  });
}

export async function deleteChecklistItem(projectId: string, itemId: string) {
  return prisma.checklistItem.delete({ where: { id: itemId, projectId } });
}

export async function listTimeline(
  projectId: string,
  scope: "LONG_TERM" | "DAY_OF",
) {
  return prisma.timelineEvent.findMany({
    where: { projectId, scope },
    orderBy: [{ sortOrder: "asc" }, { time: "asc" }],
  });
}

export async function createTimelineEvent(
  projectId: string,
  scope: "LONG_TERM" | "DAY_OF",
  input: {
    time?: string;
    title: string;
    description?: string;
    location?: string;
    durationMin?: number | null;
  },
) {
  const last = await prisma.timelineEvent.findFirst({
    where: { projectId, scope },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });
  return prisma.timelineEvent.create({
    data: {
      projectId,
      scope,
      eventType: scope === "DAY_OF" ? "WEDDING" : null,
      time: input.time?.trim() || null,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      location: input.location?.trim() || null,
      durationMin: input.durationMin ?? null,
      sortOrder: (last?.sortOrder ?? 0) + 10,
    },
  });
}

export async function updateTimelineEvent(
  projectId: string,
  eventId: string,
  data: {
    time?: string;
    title?: string;
    description?: string;
    location?: string;
    durationMin?: number | null;
    sortOrder?: number;
  },
) {
  return prisma.timelineEvent.update({
    where: { id: eventId, projectId },
    data: {
      ...(data.time !== undefined && { time: data.time?.trim() || null }),
      ...(data.title !== undefined && { title: data.title.trim() }),
      ...(data.description !== undefined && {
        description: data.description?.trim() || null,
      }),
      ...(data.location !== undefined && {
        location: data.location?.trim() || null,
      }),
      ...(data.durationMin !== undefined && { durationMin: data.durationMin }),
      ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
    },
  });
}

export async function insertTimelineAfter(
  projectId: string,
  scope: "LONG_TERM" | "DAY_OF",
  afterId: string | null,
  input: {
    time?: string;
    title: string;
    description?: string;
    location?: string;
    durationMin?: number | null;
  },
) {
  const all = await prisma.timelineEvent.findMany({
    where: { projectId, scope },
    orderBy: { sortOrder: "asc" },
    select: { id: true, sortOrder: true },
  });
  let insertSort: number;
  if (afterId === null || all.length === 0) {
    insertSort = (all[0]?.sortOrder ?? 10) - 5;
  } else {
    const idx = all.findIndex((e) => e.id === afterId);
    if (idx < 0) {
      insertSort = (all[all.length - 1]?.sortOrder ?? 0) + 10;
    } else if (idx === all.length - 1) {
      insertSort = all[idx].sortOrder + 10;
    } else {
      insertSort = (all[idx].sortOrder + all[idx + 1].sortOrder) / 2;
    }
  }
  return prisma.timelineEvent.create({
    data: {
      projectId,
      scope,
      eventType: scope === "DAY_OF" ? "WEDDING" : null,
      time: input.time?.trim() || null,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      location: input.location?.trim() || null,
      durationMin: input.durationMin ?? null,
      sortOrder: insertSort,
    },
  });
}

export async function deleteTimelineEvent(projectId: string, eventId: string) {
  return prisma.timelineEvent.delete({ where: { id: eventId, projectId } });
}
