import type { Metadata } from "next";
import { DRESS_ARCHETYPES, DRESS_QUESTIONS } from "@/lib/dress-styles";
import { DressQuizClient } from "./dress-quiz-client";

export const metadata: Metadata = {
  title: "👗 找到你的婚紗風格 — 6 題 · 90 秒",
  description:
    "公主夢幻 / 簡約現代 / 復古浪漫 / 性感優雅 / 自然清新 / 東方韻味 — 6 題小測驗，告訴你哪些婚紗品牌適合你。",
};

export const dynamic = "force-static";

export default function DressStylePage() {
  return (
    <main className="max-w-2xl mx-auto px-5 py-12 sm:py-16">
      <header className="text-center mb-10">
        <p className="text-rouge text-[10.5px] uppercase tracking-[0.22em] mb-3">
          ✦ Bridal Dress Style Quiz
        </p>
        <h1 className="font-serif text-[2.4rem] sm:text-[3rem] leading-[1.1] tracking-tight text-ink mb-4">
          找到你的
          <br />
          婚紗風格
        </h1>
        <p className="text-ink-soft text-[14.5px] leading-[1.85]">
          6 題、90 秒。
          <br />
          結果會告訴你哪些品牌跟你「對眼」。
        </p>
      </header>

      <section className="mb-10">
        <div className="text-[10.5px] uppercase tracking-[0.22em] text-ink-mute font-medium mb-3 text-center">
          ✦ 6 種婚紗風格
        </div>
        <div className="grid grid-cols-3 gap-2">
          {Object.values(DRESS_ARCHETYPES).map((a) => (
            <div
              key={a.key}
              className="text-center bg-paper border border-line-soft rounded-xl p-2"
            >
              <div
                className={
                  "text-2xl mb-1 " +
                  (a.tone === "rouge"
                    ? "text-rouge-deep"
                    : a.tone === "plum"
                      ? "text-plum-deep"
                      : a.tone === "gold"
                        ? "text-gold"
                        : "text-jade")
                }
              >
                {a.emoji}
              </div>
              <div className="text-[11px] font-medium text-ink leading-tight">
                {a.title.replace("派", "")}
              </div>
            </div>
          ))}
        </div>
      </section>

      <DressQuizClient questions={DRESS_QUESTIONS} />

      <p className="text-center text-[11.5px] text-ink-mute mt-10">
        測驗結果僅供參考，不收集任何個人資料。
      </p>
    </main>
  );
}
