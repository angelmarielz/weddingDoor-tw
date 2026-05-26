import { notFound } from "next/navigation";
import { findProjectByViewToken } from "@/lib/project";
import { ProjectShell } from "@/components/project/shell";

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function ViewProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: PageProps["params"];
}) {
  const { token } = await params;
  const project = await findProjectByViewToken(token);
  if (!project) notFound();

  return (
    <ProjectShell project={project} mode="view" token={token}>
      {children}
    </ProjectShell>
  );
}
