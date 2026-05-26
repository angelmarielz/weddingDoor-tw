import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { ProjectShell } from "@/components/project/shell";

interface PageProps {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ welcome?: string }>;
}

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: PageProps["params"];
}) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  return (
    <ProjectShell project={project} mode="edit" token={token}>
      {children}
    </ProjectShell>
  );
}
