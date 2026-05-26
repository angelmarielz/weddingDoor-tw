import { NextResponse } from "next/server";
import { findProjectByEditToken } from "@/lib/project";
import { exportGuestsCSV, importGuestsCSV } from "@/lib/guest-csv";
import { revalidatePath } from "next/cache";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const csv = await exportGuestsCSV(project.id);
  const body = "\uFEFF" + csv;
  const filename = `guests-${project.slug}-${new Date().toISOString().slice(0, 10)}.csv`;
  return new NextResponse(body, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`,
    },
  });
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const ct = req.headers.get("content-type") ?? "";
  let csvText = "";
  if (ct.includes("multipart/form-data")) {
    const fd = await req.formData();
    const file = fd.get("file");
    if (file instanceof Blob) {
      csvText = await file.text();
    }
  } else {
    csvText = await req.text();
  }

  if (!csvText.trim()) {
    return NextResponse.json({ error: "empty_csv" }, { status: 400 });
  }

  const result = await importGuestsCSV(project.id, csvText);
  revalidatePath(`/p/${token}/guests`);
  return NextResponse.json(result);
}
