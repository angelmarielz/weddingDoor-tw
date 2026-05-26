"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import {
  createMenuCourse,
  deleteMenuCourse,
  reorderMenuCourse,
  updateMenuCourse,
} from "@/lib/menu";
import type { EventType } from "@prisma/client";

async function req(token: string) {
  const p = await findProjectByEditToken(token);
  if (!p) redirect("/");
  return p;
}

function parseEventType(v: FormDataEntryValue | null): EventType {
  const s = String(v ?? "WEDDING") as EventType;
  return s;
}
function parseBool(v: FormDataEntryValue | null) {
  return v === "on" || v === "true" || v === "1";
}

export async function addMenuCourseAction(token: string, fd: FormData) {
  const p = await req(token);
  const name = String(fd.get("name") ?? "").trim();
  if (!name) return;
  await createMenuCourse(p.id, {
    name,
    description: String(fd.get("description") ?? ""),
    vegetarian: parseBool(fd.get("vegetarian")),
    containsAllergen: String(fd.get("containsAllergen") ?? ""),
    eventType: parseEventType(fd.get("eventType")),
  });
  revalidatePath(`/p/${token}/menu`);
}

export async function updateMenuCourseAction(
  token: string,
  courseId: string,
  fd: FormData,
) {
  const p = await req(token);
  await updateMenuCourse(p.id, courseId, {
    name: String(fd.get("name") ?? ""),
    description: String(fd.get("description") ?? ""),
    vegetarian: parseBool(fd.get("vegetarian")),
    containsAllergen: String(fd.get("containsAllergen") ?? ""),
  });
  revalidatePath(`/p/${token}/menu`);
}

export async function deleteMenuCourseAction(token: string, courseId: string) {
  const p = await req(token);
  await deleteMenuCourse(p.id, courseId);
  revalidatePath(`/p/${token}/menu`);
}

export async function moveMenuCourseAction(
  token: string,
  courseId: string,
  direction: -1 | 1,
) {
  const p = await req(token);
  await reorderMenuCourse(p.id, courseId, direction);
  revalidatePath(`/p/${token}/menu`);
}
