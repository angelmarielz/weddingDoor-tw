import Link from "next/link";
import { t } from "@/messages/zh-TW";

export const metadata = { title: "全部籌備工具" };

export default function ToolsIndexPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-hero-tint">
        <div className="absolute inset-0 bg-paper-grain opacity-70 pointer-events-none" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 py-16 sm:py-20 text-center flex flex-col items-center">
          <span className="pill pill-rouge mb-5">✦ 籌備工具總覽</span>
          <h1 className="font-serif text-[2rem] sm:text-[2.6rem] leading-[1.15] tracking-tight text-ink mb-5">
            {t.toolsGrid.title}
          </h1>
          <p className="text-[17px] text-ink-soft leading-relaxed max-w-2xl">
            {t.toolsGrid.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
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
    </>
  );
}
