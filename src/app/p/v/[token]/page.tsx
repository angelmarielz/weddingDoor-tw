import { notFound } from "next/navigation";
import { findProjectByViewToken } from "@/lib/project";

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function ViewProjectDashboard({ params }: PageProps) {
  const { token } = await params;
  const project = await findProjectByViewToken(token);
  if (!project) notFound();

  const coupleLabel =
    [project.partnerAName, project.partnerBName].filter(Boolean).join(" & ") ||
    "婚禮專案";

  return (
    <div className="max-w-3xl">
      <p className="text-rouge text-xs tracking-widest mb-2">瀏覽模式</p>
      <h1 className="font-serif text-3xl mb-4">{coupleLabel}</h1>
      <p className="text-ink-soft leading-relaxed">
        你正在以「瀏覽連結」開啟此專案，可以查看公開的籌備進度，但無法新增或修改任何資料。
        如果你需要編輯權限，請向新人索取編輯連結。
      </p>

      <div className="mt-8 grid sm:grid-cols-2 gap-4">
        <div className="card-soft p-5">
          <h3 className="font-semibold mb-2">籌備進度</h3>
          <p className="text-sm text-ink-soft">
            上方導覽列各模組為唯讀視圖，可查看待辦完成度、流程表與菜單。
          </p>
        </div>
        <div className="card-soft p-5">
          <h3 className="font-semibold mb-2">婚禮網站</h3>
          <p className="text-sm text-ink-soft">
            公開的婚禮網站位於：<code className="bg-paper-deep px-2 py-0.5 rounded">/w/{project.slug}</code>
          </p>
        </div>
      </div>
    </div>
  );
}
