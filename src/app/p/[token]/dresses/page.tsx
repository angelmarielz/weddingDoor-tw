import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { prisma } from "@/lib/db";
import { DressesView } from "./dresses-view";

export const metadata = { title: "禮服清單" };

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function DressesPage({ params }: PageProps) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const outfits = await prisma.dressOutfit.findMany({
    where: { projectId: project.id },
    orderBy: [{ occasion: "asc" }, { sortOrder: "asc" }],
  });

  const totalPriceTwd = outfits.reduce(
    (sum, o) => sum + (o.priceTwd ?? 0),
    0,
  );

  return (
    <div className="space-y-6">
      <header>
        <span className="pill pill-plum mb-3">👗 禮服清單</span>
        <h1 className="font-serif text-3xl sm:text-[2.2rem] mt-1">
          {outfits.length} 套禮服
        </h1>
        <p className="text-ink-soft text-sm mt-2 max-w-2xl leading-relaxed">
          台灣婚禮新娘平均會穿 2-4 套：主婚紗、二進敬酒服、文定旗袍、送客等。
          把每一套的試穿狀態、貸款 / 買斷、預算和取件日都記下來，到時不會手忙腳亂。
          {totalPriceTwd > 0 && (
            <>
              {" "}目前累計預算 <strong className="text-rouge tabular-nums">
                NT$ {totalPriceTwd.toLocaleString()}
              </strong>。
            </>
          )}
        </p>
      </header>

      <DressesView token={token} outfits={outfits} />
    </div>
  );
}
