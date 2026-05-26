import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { SettingsForm } from "./settings-form";

export const metadata = { title: "專案設定" };

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function SettingsPage({ params }: PageProps) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  return (
    <div className="space-y-6 max-w-2xl">
      <header>
        <p className="text-rouge text-xs tracking-widest mb-2">專案設定</p>
        <h1 className="font-serif text-3xl">基本資料</h1>
      </header>

      <SettingsForm
        token={token}
        initial={{
          partnerAName: project.partnerAName ?? "",
          partnerBName: project.partnerBName ?? "",
          region: project.region ?? "",
        }}
      />
    </div>
  );
}
