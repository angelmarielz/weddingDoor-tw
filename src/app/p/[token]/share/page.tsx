import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { SharePanel } from "./share-panel";

interface PageProps {
  params: Promise<{ token: string }>;
}

export const metadata = { title: "分享與權限" };

export default async function SharePage({ params }: PageProps) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  return (
    <div className="space-y-6 max-w-3xl">
      <header>
        <p className="text-rouge text-xs tracking-widest mb-2">分享與權限</p>
        <h1 className="font-serif text-3xl">兩個連結，誰拿誰就能看 / 改</h1>
      </header>

      <p className="text-ink-soft leading-relaxed">
        我們不用帳號密碼，而是用「連結」當鑰匙。
        把編輯連結傳給另一半和父母（可以修改一切），
        把瀏覽連結傳給賓客或工作人員（只能看不能改）。
      </p>

      <SharePanel editToken={project.editToken} viewToken={project.viewToken} />

      <section className="card-soft p-5">
        <h2 className="font-semibold mb-2">如果連結不小心傳錯人怎麼辦？</h2>
        <p className="text-sm text-ink-soft">
          你可以在「設定」頁面重新生成兩個連結。
          舊連結會立即失效，再也無法存取這個專案。
          建議只在真的有疑慮時才重新生成，因為所有家人手上的舊連結也都要重發。
        </p>
      </section>
    </div>
  );
}
