import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { listNotes } from "@/lib/notes";
import { NotesEditor } from "./notes-editor";
import type { PersonalityKey } from "@/lib/wizard";

export const metadata = { title: "筆記" };

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function NotesPage({ params }: PageProps) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const notes = await listNotes(project.id);

  return (
    <div className="space-y-6">
      <header>
        <span className="pill pill-plum mb-3">筆記</span>
        <h1 className="font-serif text-3xl sm:text-[2.2rem] mt-1">
          {notes.length} 則筆記
        </h1>
        <p className="text-ink-soft text-sm mt-2 max-w-2xl">
          散落在腦袋裡、LINE 對話、便條紙上的東西都放這裡：
          想到的點子、和廠商的通話記錄、要給司儀的稿子、清單以外的待辦。
        </p>
      </header>

      <NotesEditor
        token={token}
        notes={notes}
        personalityKey={(project.weddingPersonalityKey ?? null) as PersonalityKey | null}
        projectBudgetTwd={project.estimatedBudgetTwd ?? null}
        projectGuests={project.estimatedGuests ?? null}
      />
    </div>
  );
}
