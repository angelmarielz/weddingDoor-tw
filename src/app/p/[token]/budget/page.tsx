import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { listBudgetCategories, summarizeBudget } from "@/lib/budget";
import { Card } from "@/components/ui/card";
import { formatTWD } from "@/lib/utils";
import { CategorySection } from "./category-section";
import { AddCategoryForm } from "./add-category-form";

export const metadata = { title: "預算試算" };

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function BudgetPage({ params }: PageProps) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const [categories, summary] = await Promise.all([
    listBudgetCategories(project.id),
    summarizeBudget(project.id),
  ]);

  const percentSpent =
    summary.plannedTotal > 0
      ? Math.min(
          100,
          Math.round((summary.actualTotal / summary.plannedTotal) * 100),
        )
      : 0;

  return (
    <div className="space-y-8">
      <header>
        <p className="text-rouge text-xs tracking-widest mb-2">預算試算</p>
        <h1 className="font-serif text-3xl mb-2">總覽</h1>
        <p className="text-ink-soft text-sm">
          每一筆都可以填預估、訂金、實際支出與付款日期。實際數字會自動加總。
        </p>
        <div className="mt-3 inline-flex items-center gap-1.5 text-[12px]">
          <a
            href="/reference/red-envelope"
            target="_blank"
            rel="noreferrer"
            className="text-rouge hover:underline"
          >
            ✦ 紅包 / 聘金 / 嫁妝 行情參考表
          </a>
          <span className="text-ink-mute">·</span>
          <span className="text-ink-soft">台 / 港 / 星馬 / 北美</span>
        </div>
      </header>

      <section className="grid sm:grid-cols-4 gap-3">
        <Card className="p-4">
          <div className="text-xs text-ink-soft mb-1">預估總額</div>
          <div className="font-semibold text-lg">
            {formatTWD(summary.plannedTotal)}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-ink-soft mb-1">已付訂金</div>
          <div className="font-semibold text-lg">
            {formatTWD(summary.depositTotal)}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-ink-soft mb-1">實際支出</div>
          <div className="font-semibold text-lg text-rouge">
            {formatTWD(summary.actualTotal)}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-ink-soft mb-1">尚未付清</div>
          <div className="font-semibold text-lg">
            {formatTWD(summary.outstandingTotal)}
          </div>
        </Card>
      </section>

      <section className="card-soft p-5">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-ink-soft">執行進度</span>
          <span className="font-medium">{percentSpent}%</span>
        </div>
        <div className="w-full h-3 rounded-full bg-paper-deep overflow-hidden">
          <div
            className="h-full bg-rouge transition-all"
            style={{ width: `${percentSpent}%` }}
          />
        </div>
      </section>

      <AddCategoryForm token={token} />

      <section className="space-y-4">
        {categories.map((cat) => (
          <CategorySection key={cat.id} token={token} category={cat} />
        ))}
        {categories.length === 0 && (
          <Card className="text-center text-ink-soft py-12">
            還沒有任何預算分類。上方表單可以新增。
          </Card>
        )}
      </section>
    </div>
  );
}
