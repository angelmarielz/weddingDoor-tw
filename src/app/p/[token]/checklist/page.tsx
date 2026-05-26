import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { listChecklist } from "@/lib/schedule";
import { Card } from "@/components/ui/card";
import { ChecklistView } from "./checklist-view";
import { AddChecklistForm } from "./add-form";

export const metadata = { title: "籌備清單" };

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function ChecklistPage({ params }: PageProps) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const items = await listChecklist(project.id);
  const done = items.filter((i) => i.done).length;
  const total = items.length;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="space-y-8">
      <header>
        <p className="text-rouge text-xs tracking-widest mb-2">籌備清單</p>
        <h1 className="font-serif text-3xl mb-2">
          {done} / {total} 已完成（{percent}%）
        </h1>
        <p className="text-ink-soft text-sm">
          內建台灣婚禮 30 多項任務，照順序勾掉就好。也可以新增自己的項目。
        </p>
      </header>

      <Card className="p-4">
        <div className="w-full h-3 rounded-full bg-paper-deep overflow-hidden">
          <div
            className="h-full bg-jade transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>
      </Card>

      <AddChecklistForm token={token} />

      <ChecklistView token={token} items={items} />
    </div>
  );
}
