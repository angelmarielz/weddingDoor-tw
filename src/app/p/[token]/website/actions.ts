"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireProjectByEditToken as req } from "@/lib/project";
import { prisma } from "@/lib/db";
import {
  upsertWebsitePage,
  websiteCacheTag,
  type PageKey,
} from "@/lib/website";
import type { Prisma } from "@prisma/client";

function rev(token: string, slug: string) {
  // Purge the editor view (RSC payload cache) and the public route.
  revalidatePath(`/p/${token}/website`);
  revalidatePath(`/w/${slug}`);
  // Purge the Data Cache slice that backs `getCachedPublicWebsite`.
  // "max" = stale-while-revalidate — next visitor sees the prior payload
  // instantly while a fresh one is recomputed in the background, which
  // matches our autosave UX better than a hard miss.
  revalidateTag(websiteCacheTag(slug), "max");
}

/* -------------------- Project-level website settings -------------------- */

export async function updateWebsiteSettingsAction(
  token: string,
  fd: FormData,
  opts?: { skipRevalidate?: boolean },
) {
  const project = await req(token);

  const newSlug = String(fd.get("slug") ?? "").trim().toLowerCase();
  const themeColor = String(fd.get("themeColor") ?? "").trim();
  const coverPhoto = String(fd.get("coverPhoto") ?? "").trim();
  const themeStyle = String(fd.get("themeStyle") ?? "classic").trim();
  const validTheme =
    themeStyle === "classic" || themeStyle === "modern" || themeStyle === "garden"
      ? themeStyle
      : "classic";

  // Validate slug (3-40 chars, lowercase letters/numbers/hyphen only).
  const slugOk = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(newSlug);

  let slugChangedTo: string | null = null;
  if (slugOk && newSlug !== project.slug) {
    const exists = await prisma.project.findUnique({
      where: { slug: newSlug },
      select: { id: true },
    });
    if (!exists) slugChangedTo = newSlug;
  }

  await prisma.project.update({
    where: { id: project.id },
    data: {
      ...(slugChangedTo && { slug: slugChangedTo }),
      themeColor: themeColor || null,
      themeStyle: validTheme,
      coverPhoto: coverPhoto || null,
    },
  });

  if (!opts?.skipRevalidate) rev(token, slugChangedTo ?? project.slug);
}

/* -------------------- Per-page content update -------------------- */

export async function updatePageContentAction(
  token: string,
  pageKey: PageKey,
  patch: { title?: string; isPublic?: boolean; content?: Prisma.InputJsonValue },
  opts?: { skipRevalidate?: boolean },
) {
  const project = await req(token);
  await upsertWebsitePage(project.id, pageKey, patch);
  if (!opts?.skipRevalidate) rev(token, project.slug);
}

/* -------------------- Toggle "publish" for a page -------------------- */

export async function togglePagePublishAction(
  token: string,
  pageKey: PageKey,
  isPublic: boolean,
) {
  const project = await req(token);
  await upsertWebsitePage(project.id, pageKey, { isPublic });
  rev(token, project.slug);
}

/* -------------------- Coordinated revalidation after a saveAll batch -------------------- */

/**
 * Called once by the editor coordinator after a `saveAll()` (or after the
 * autosave debounce settles) so the public website RSC payload reflects the
 * latest edits without thrashing the server on every keystroke.
 */
export async function revalidateWebsiteAfterAutosave(token: string) {
  const project = await req(token);
  rev(token, project.slug);
}
