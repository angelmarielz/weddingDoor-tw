import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  ALLOWED_MIME,
  MAX_FILE_BYTES,
  uploadImage,
} from "@/lib/storage";

/**
 * POST /api/upload/[uploadToken]
 *
 * Public guest-photo upload — no edit access required.
 * Project resolved via the per-project guestUploadToken.
 * Photos start with isPublic=false (require admin approval).
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ uploadToken: string }> },
) {
  const { uploadToken } = await params;

  const project = await prisma.project.findUnique({
    where: { guestUploadToken: uploadToken },
    select: { id: true, guestUploadEnabled: true },
  });
  if (!project || !project.guestUploadEnabled) {
    return NextResponse.json({ error: "upload_disabled" }, { status: 404 });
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
      { error: "unsupported_mime", got: file.type },
      { status: 415 },
    );
  }

  const guestName =
    String(form.get("guestName") ?? "")
      .trim()
      .slice(0, 40) || null;

  const fileName = (file as Blob & { name?: string }).name ?? "upload.jpg";
  const buffer = Buffer.from(await file.arrayBuffer());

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

  const photo = await prisma.photo.create({
    data: {
      projectId: project.id,
      url: result.url,
      uploadedBy: guestName,
      isPublic: false,
    },
  });

  return NextResponse.json({
    ok: true,
    photoId: photo.id,
    storage: result.storage,
    size: result.size,
  });
}
