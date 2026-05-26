"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { prisma } from "@/lib/db";
import { upsertWebsitePage, type PageKey } from "@/lib/website";
import type { Prisma } from "@prisma/client";

async function req(token: string) {
  const p = await findProjectByEditToken(token);
  if (!p) redirect("/");
  return p;
}

function rev(token: string, slug: string) {
  revalidatePath(`/p/${token}/website`);
  revalidatePath(`/w/${slug}`);
}

/* -------------------- Project-level website settings -------------------- */

export async function updateWebsiteSettingsAction(
  token: string,
  fd: FormData,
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

  rev(token, slugChangedTo ?? project.slug);
}

/* -------------------- Per-page content update -------------------- */

export async function updatePageContentAction(
  token: string,
  pageKey: PageKey,
  patch: { title?: string; isPublic?: boolean; content?: Prisma.InputJsonValue },
) {
  const project = await req(token);
  await upsertWebsitePage(project.id, pageKey, patch);
  rev(token, project.slug);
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
