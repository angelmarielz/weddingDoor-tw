import { prisma } from "@/lib/db";
import type { EventType } from "@prisma/client";

export interface PhotoInput {
  url: string;
  thumbUrl?: string;
  caption?: string;
  eventType?: EventType | null;
  isPublic?: boolean;
  uploadedBy?: string;
}

export async function listPhotos(projectId: string, eventType?: EventType | "ALL") {
  return prisma.photo.findMany({
    where: {
      projectId,
      ...(eventType && eventType !== "ALL" && { eventType }),
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createPhoto(projectId: string, input: PhotoInput) {
  if (!input.url.trim()) throw new Error("url_required");
  return prisma.photo.create({
    data: {
      projectId,
      url: input.url.trim(),
      thumbUrl: input.thumbUrl?.trim() || null,
      caption: input.caption?.trim() || null,
      eventType: input.eventType ?? null,
      isPublic: input.isPublic ?? false,
      uploadedBy: input.uploadedBy?.trim() || null,
    },
  });
}

export async function createPhotosBatch(
  projectId: string,
  urls: string[],
  defaults?: { eventType?: EventType | null; isPublic?: boolean },
) {
  const cleaned = urls.map((u) => u.trim()).filter(Boolean);
  if (cleaned.length === 0) return { count: 0 };
  await prisma.photo.createMany({
    data: cleaned.map((url) => ({
      projectId,
      url,
      eventType: defaults?.eventType ?? null,
      isPublic: defaults?.isPublic ?? false,
    })),
  });
  return { count: cleaned.length };
}

export async function updatePhoto(
  projectId: string,
  photoId: string,
  patch: Partial<PhotoInput>,
) {
  return prisma.photo.updateMany({
    where: { id: photoId, projectId },
    data: {
      ...(patch.caption !== undefined && {
        caption: patch.caption?.trim() || null,
      }),
      ...(patch.eventType !== undefined && { eventType: patch.eventType }),
      ...(patch.isPublic !== undefined && { isPublic: patch.isPublic }),
    },
  });
}

export async function deletePhoto(projectId: string, photoId: string) {
  return prisma.photo.deleteMany({ where: { id: photoId, projectId } });
}

export async function photoStats(projectId: string) {
  const photos = await prisma.photo.findMany({
    where: { projectId },
    select: { eventType: true, isPublic: true },
  });
  return {
    total: photos.length,
    publicCount: photos.filter((p) => p.isPublic).length,
    byEvent: photos.reduce<Record<string, number>>((acc, p) => {
      const key = p.eventType ?? "_none";
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {}),
  };
}
