import { NextResponse } from "next/server";
import { findProjectByEditToken } from "@/lib/project";
import { prisma } from "@/lib/db";
import {
  ALLOWED_MIME,
  MAX_FILE_BYTES,
  uploadImage,
} from "@/lib/storage";
import type { EventType } from "@prisma/client";

/**
 * POST /api/p/[token]/upload
 *
 * Multipart form-data:
 *   file       — required, image file
 *   caption    — optional string
 *   eventType  — optional EventType
 *   isPublic   — optional "true" / "false"
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const form = await req.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "invalid_form" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof Blob)) {
    return NextResponse.json({ error: "file_required" }, { status: 400 });
  }

  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "file_too_large", maxBytes: MAX_FILE_BYTES },
      { status: 413 },
    );
  }
  if (!ALLOWED_MIME.has(file.type)) {
    return NextResponse.json(
      { error: "unsupported_mime", got: file.type, allowed: Array.from(ALLOWED_MIME) },
      { status: 415 },
    );
  }

  const fileName =
    (file as Blob & { name?: string }).name ?? "upload.jpg";
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  let result;
  try {
    result = await uploadImage({
      projectId: project.id,
      fileName,
      contentType: file.type,
      body: buffer,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown";
    return NextResponse.json({ error: "upload_failed", detail: msg }, { status: 500 });
  }

  const caption = String(form.get("caption") ?? "").trim() || null;
  const eventTypeRaw = String(form.get("eventType") ?? "").trim();
  const eventType =
    eventTypeRaw && /^[A-Z_]+$/.test(eventTypeRaw)
      ? (eventTypeRaw as EventType)
      : null;
  const isPublic = String(form.get("isPublic") ?? "") === "true";

  const photo = await prisma.photo.create({
    data: {
      projectId: project.id,
      url: result.url,
      caption,
      eventType,
      isPublic,
    },
  });

  return NextResponse.json({
    photo: {
      id: photo.id,
      url: photo.url,
      caption: photo.caption,
      eventType: photo.eventType,
      isPublic: photo.isPublic,
    },
    storage: result.storage,
    size: result.size,
  });
}
