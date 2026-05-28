import type { Metadata } from "next";
import Link from "next/link";
import { submitTestimonialAction } from "./actions";

export const metadata: Metadata = {
  title: "分享你的婚禮故事 — WeddingDoor",
  description:
    "用過 WeddingDoor 籌備婚禮的新人，歡迎分享你的故事。我們會審核後刊登在首頁。",
};

export const dynamic = "force-static";

export default function ShareStoryPage() {
  return (
    <main className="max-w-2xl mx-auto px-5 py-12 sm:py-16">
      <header className="mb-8">
        <p className="text-rouge text-[10.5px] uppercase tracking-[0.22em] mb-3">
          ✦ Share Your Story
        </p>
        <h1 className="font-serif text-[2.4rem] sm:text-[3rem] leading-[1.1] tracking-tight text-ink mb-4">
          分享你的婚禮故事
        </h1>
        <p className="text-ink-soft text-[14.5px] leading-[1.85]">
          你用過 WeddingDoor 籌備婚禮，想讓其他人聽你的經驗？
          填一下我們會審核後刊登在首頁。
        </p>
      </header>

      <form action={submitTestimonialAction} className="card-soft p-6 sm:p-8 space-y-5">
        <div>
          <label htmlFor="couple" className="text-[12px] uppercase tracking-wider text-ink-mute block mb-1.5">
            新人稱呼 *
          </label>
          <input
            id="couple"
            name="coupleLabel"
            required
            maxLength={80}
            placeholder="例：雅婷 & 明洋（可用化名）"
            className="w-full px-3 py-2 text-sm bg-paper-deep/30 border border-line-soft rounded-lg focus:outline-none focus:ring-2 focus:ring-rouge-soft focus:border-rouge"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="region" className="text-[12px] uppercase tracking-wider text-ink-mute block mb-1.5">
              婚禮地區
            </label>
            <input
              id="region"
              name="region"
              maxLength={40}
              placeholder="台北 / 台中 / 海外…"
              className="w-full px-3 py-2 text-sm bg-paper-deep/30 border border-line-soft rounded-lg focus:outline-none focus:ring-2 focus:ring-rouge-soft focus:border-rouge"
            />
          </div>
          <div>
            <label htmlFor="month" className="text-[12px] uppercase tracking-wider text-ink-mute block mb-1.5">
              婚禮月份
            </label>
            <input
              id="month"
              name="weddingMonth"
              maxLength={40}
              placeholder="2026 年 10 月"
              className="w-full px-3 py-2 text-sm bg-paper-deep/30 border border-line-soft rounded-lg focus:outline-none focus:ring-2 focus:ring-rouge-soft focus:border-rouge"
            />
          </div>
        </div>

        <div>
          <label htmlFor="personality" className="text-[12px] uppercase tracking-wider text-ink-mute block mb-1.5">
            你的婚禮性格
          </label>
          <select
            id="personality"
            name="personalityKey"
            className="w-full px-3 py-2 text-sm bg-paper border border-line-soft rounded-lg focus:outline-none focus:ring-2 focus:ring-rouge-soft focus:border-rouge"
          >
            <option value="">不確定</option>
            <option value="classic_traditional">🏮 經典傳統派</option>
            <option value="minimal_modern">💎 極簡現代派</option>
            <option value="outdoor_party">🌿 戶外輕奢派</option>
            <option value="destination">✈️ 海外目的地派</option>
            <option value="civil_intimate">📄 公證 + 補請派</option>
            <option value="small_ceremony">🤍 私密小儀式派</option>
          </select>
        </div>

        <div>
          <label htmlFor="story" className="text-[12px] uppercase tracking-wider text-ink-mute block mb-1.5">
            你的故事（30-600 字）*
          </label>
          <textarea
            id="story"
            name="story"
            required
            minLength={30}
            maxLength={600}
            rows={6}
            placeholder="例：我們訂結合一場，預算 100 萬，主要靠流程圖把整個籌備視覺化…"
            className="w-full px-3 py-2 text-sm bg-paper-deep/30 border border-line-soft rounded-lg focus:outline-none focus:ring-2 focus:ring-rouge-soft focus:border-rouge resize-y leading-relaxed"
          />
        </div>

        <div>
          <label htmlFor="feature" className="text-[12px] uppercase tracking-wider text-ink-mute block mb-1.5">
            最受用的功能 *
          </label>
          <input
            id="feature"
            name="featureHighlight"
            required
            maxLength={120}
            placeholder="例：性格測驗自動預填 — 預算結構建議"
            className="w-full px-3 py-2 text-sm bg-paper-deep/30 border border-line-soft rounded-lg focus:outline-none focus:ring-2 focus:ring-rouge-soft focus:border-rouge"
          />
        </div>

        <div>
          <label htmlFor="takeaway" className="text-[12px] uppercase tracking-wider text-ink-mute block mb-1.5">
            一句話建議給其他新人（可選）
          </label>
          <input
            id="takeaway"
            name="takeaway"
            maxLength={160}
            placeholder="例：禮俗事先攤開來討論比婚禮當天少踩 100 個地雷。"
            className="w-full px-3 py-2 text-sm bg-paper-deep/30 border border-line-soft rounded-lg focus:outline-none focus:ring-2 focus:ring-rouge-soft focus:border-rouge"
          />
        </div>

        <div>
          <label htmlFor="email" className="text-[12px] uppercase tracking-wider text-ink-mute block mb-1.5">
            聯絡 email（可選，僅作為我們確認用）
          </label>
          <input
            id="email"
            name="contactEmail"
            type="email"
            maxLength={120}
            placeholder="不會顯示在頁面上"
            className="w-full px-3 py-2 text-sm bg-paper-deep/30 border border-line-soft rounded-lg focus:outline-none focus:ring-2 focus:ring-rouge-soft focus:border-rouge"
          />
        </div>

        <div className="text-[11.5px] text-ink-soft bg-paper-deep/30 rounded-lg p-3 leading-relaxed">
          ✦ <strong>送出之後</strong>：我們會審核內容（避免廣告 / 不雅內容），通過後刊登在首頁。
          審核時間約 1-3 工作天。
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Link
            href="/"
            className="text-[13px] text-ink-soft hover:text-rouge px-5 py-2"
          >
            取消
          </Link>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-rouge text-white font-medium text-[14px] hover:bg-rouge-deep transition-colors"
          >
            ✦ 送出故事
          </button>
        </div>
      </form>
    </main>
  );
}
