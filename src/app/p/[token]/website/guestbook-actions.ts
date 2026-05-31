"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireProjectByEditToken as req } from "@/lib/project";
import { prisma } from "@/lib/db";
import {
  createGuestbookEntry,
  deleteGuestbookEntry,
  setGuestbookEntryApproval,
  findGuestsByName,
} from "@/lib/guestbook";
import { guestbookCacheTag } from "@/lib/website";

/* ---------------- Admin (editor) actions ---------------- */

export async function deleteGuestbookEntryAction(
  token: string,
  entryId: string,
) {
  const project = await req(token);
  await deleteGuestbookEntry(project.id, entryId);
  revalidatePath(`/p/${token}/website`);
  revalidatePath(`/w/${project.slug}`);
  // Only the guestbook slice changed — keep the heavy website snapshot warm.
  revalidateTag(guestbookCacheTag(project.id), "max");
}

export async function toggleGuestbookApprovalAction(
  token: string,
  entryId: string,
  isApproved: boolean,
) {
  const project = await req(token);
  await setGuestbookEntryApproval(project.id, entryId, isApproved);
  revalidatePath(`/p/${token}/website`);
  revalidatePath(`/w/${project.slug}`);
  revalidateTag(guestbookCacheTag(project.id), "max");
}

/* ---------------- Public (visitor) actions ---------------- */

/**
 * Public: post a new guestbook entry from /w/[slug].
 * No edit token required. Project resolved by slug.
 */
export async function postGuestbookEntryAction(
  slug: string,
  fd: FormData,
): Promise<{ ok: boolean; error?: string }> {
  const name = String(fd.get("name") ?? "").trim();
  const message = String(fd.get("message") ?? "").trim();
  if (!name || !message) {
    return { ok: false, error: "請填寫姓名與留言內容。" };
  }
  if (message.length > 1000) {
    return { ok: false, error: "留言不可超過 1000 字。" };
  }
  const project = await prisma.project.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!project) return { ok: false, error: "找不到這個婚禮網站。" };

  await createGuestbookEntry(project.id, { name, message });
  revalidatePath(`/w/${slug}`);
  // Visitors only mutate the guestbook slice — purge that tag so other
  // visitors load the fresh comment list, but leave the website snapshot
  // (which is the expensive query) alone.
  revalidateTag(guestbookCacheTag(project.id), "max");
  return { ok: true };
}

/**
 * Public: look up a guest by name on /w/[slug] to find their RSVP link.
 * Returns at most 10 matches.
 */
export async function lookupRsvpAction(
  slug: string,
  query: string,
): Promise<{
  ok: true;
  matches: Array<{
    name: string;
    relation: string | null;
    family: string | null;
    rsvpToken: string;
  }>;
} | { ok: false; error: string }> {
  const project = await prisma.project.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!project) return { ok: false, error: "找不到這個婚禮網站。" };

  const matches = await findGuestsByName(project.id, query);
  return {
    ok: true,
    matches: matches
      .filter((m) => m.rsvpToken)
      .map((m) => ({
        name: m.name,
        relation: m.relation,
        family: m.family?.name ?? null,
        rsvpToken: m.rsvpToken!,
      })),
  };
}
