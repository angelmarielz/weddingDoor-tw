import { NextResponse } from "next/server";
import { createProject } from "@/lib/project";
import { createProjectSchema } from "@/lib/validators";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_input", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const project = await createProject(parsed.data);
  return NextResponse.json(
    {
      id: project.id,
      slug: project.slug,
      editToken: project.editToken,
      viewToken: project.viewToken,
    },
    { status: 201 },
  );
}
