import { prisma } from "@/lib/db";
import type { EventType } from "@prisma/client";

export interface MenuCourseInput {
  name: string;
  description?: string;
  vegetarian?: boolean;
  containsAllergen?: string;
  eventType?: EventType;
}

export async function listMenuCourses(projectId: string, eventType?: EventType) {
  return prisma.menuCourse.findMany({
    where: { projectId, ...(eventType && { eventType }) },
    orderBy: { sortOrder: "asc" },
  });
}

export async function createMenuCourse(
  projectId: string,
  input: MenuCourseInput,
) {
  const last = await prisma.menuCourse.findFirst({
    where: { projectId, eventType: input.eventType ?? "WEDDING" },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });
  return prisma.menuCourse.create({
    data: {
      projectId,
      name: input.name.trim(),
      description: input.description?.trim() || null,
      vegetarian: input.vegetarian ?? false,
      containsAllergen: input.containsAllergen?.trim() || null,
      eventType: input.eventType ?? "WEDDING",
      sortOrder: (last?.sortOrder ?? 0) + 10,
    },
  });
}

export async function updateMenuCourse(
  projectId: string,
  courseId: string,
  patch: Partial<MenuCourseInput>,
) {
  return prisma.menuCourse.updateMany({
    where: { id: courseId, projectId },
    data: {
      ...(patch.name !== undefined && { name: patch.name.trim() }),
      ...(patch.description !== undefined && {
        description: patch.description?.trim() || null,
      }),
      ...(patch.vegetarian !== undefined && { vegetarian: patch.vegetarian }),
      ...(patch.containsAllergen !== undefined && {
        containsAllergen: patch.containsAllergen?.trim() || null,
      }),
    },
  });
}

export async function deleteMenuCourse(projectId: string, courseId: string) {
  return prisma.menuCourse.deleteMany({
    where: { id: courseId, projectId },
  });
}

export async function reorderMenuCourse(
  projectId: string,
  courseId: string,
  direction: -1 | 1,
) {
  const all = await prisma.menuCourse.findMany({
    where: { projectId },
    orderBy: { sortOrder: "asc" },
    select: { id: true, sortOrder: true, eventType: true },
  });
  const idx = all.findIndex((c) => c.id === courseId);
  if (idx < 0) return;
  const swap = all[idx + direction];
  if (!swap) return;
  await prisma.$transaction([
    prisma.menuCourse.update({
      where: { id: all[idx].id },
      data: { sortOrder: swap.sortOrder },
    }),
    prisma.menuCourse.update({
      where: { id: swap.id },
      data: { sortOrder: all[idx].sortOrder },
    }),
  ]);
}
