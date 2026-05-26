import Link from "next/link";
import { t } from "@/messages/zh-TW";

export const metadata = { title: "全部籌備工具" };

export default function ToolsIndexPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
      <p className="text-rouge text-sm tracking-widest mb-3">籌備工具總覽</p>
      <h1 className="font-serif text-3xl sm:text-4xl mb-4">
        {t.toolsGrid.title}
      </h1>
      <p className="text-ink-soft max-w-2xl mb-12">{t.toolsGrid.subtitle}</p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {t.toolsGrid.items.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            className="card-soft p-6 group hover:border-rouge transition-colors"
          >
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-semibold text-lg group-hover:text-rouge">
                {item.title}
              </h3>
              <span className="text-rouge opacity-0 group-hover:opacity-100">
                →
              </span>
            </div>
            <p className="text-ink-soft text-sm leading-relaxed">{item.body}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
