import { prisma } from "@/lib/db";

export async function listGuestbookEntries(
  projectId: string,
  opts?: { onlyApproved?: boolean },
) {
  return prisma.guestbookEntry.findMany({
    where: {
      projectId,
      ...(opts?.onlyApproved && { isApproved: true }),
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createGuestbookEntry(
  projectId: string,
  data: { name: string; message: string },
) {
  return prisma.guestbookEntry.create({
    data: {
      projectId,
      name: data.name.trim().slice(0, 60),
      message: data.message.trim().slice(0, 1000),
      isApproved: true,
    },
  });
}

export async function deleteGuestbookEntry(projectId: string, entryId: string) {
  return prisma.guestbookEntry.deleteMany({
    where: { id: entryId, projectId },
  });
}

export async function setGuestbookEntryApproval(
  projectId: string,
  entryId: string,
  isApproved: boolean,
) {
  return prisma.guestbookEntry.updateMany({
    where: { id: entryId, projectId },
    data: { isApproved },
  });
}

/**
 * Find guests by partial name match — used by public RSVP lookup.
 * Returns minimal info needed to redirect (rsvpToken only).
 */
export async function findGuestsByName(projectId: string, query: string) {
  const q = query.trim();
  if (!q) return [];
  return prisma.guest.findMany({
    where: {
      projectId,
      AND: [
        { rsvpToken: { not: null } },
        {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { nameEn: { contains: q, mode: "insensitive" } },
          ],
        },
      ],
    },
    select: {
      id: true,
      name: true,
      relation: true,
      family: { select: { name: true } },
      rsvpToken: true,
    },
    take: 10,
  });
}
