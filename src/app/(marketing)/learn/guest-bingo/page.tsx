import type { Metadata } from "next";
import Link from "next/link";
import { BingoCard } from "./bingo-card";

export const metadata: Metadata = {
  title: "🎯 賓客 Bingo 卡 — 讓婚禮賓客互動的破冰神器",
  description:
    "5x5 隨機 Bingo 卡 — 50+ 個提示讓賓客在婚宴間互相認識、敬酒、拍照。可印出在桌上發放，連線最快的賓客可以領小獎品。",
  openGraph: {
    title: "婚禮賓客 Bingo 卡",
    description: "婚禮現場互動破冰神器 — 5x5 隨機 Bingo + 50 個提示池。",
  },
};

export const revalidate = 86400;

export default function GuestBingoPage() {
  return (
    <main className="max-w-4xl mx-auto px-5 py-12 sm:py-16">
      {/* Hero */}
      <header className="text-center mb-12">
        <p className="text-rouge text-[10.5px] uppercase tracking-[0.22em] mb-3">
          ✦ Guest Bingo
        </p>
        <h1 className="font-serif text-[2.4rem] sm:text-[3rem] leading-[1.1] tracking-tight text-ink mb-4">
          賓客 Bingo 卡
        </h1>
        <p className="text-ink-soft text-[14.5px] leading-[1.85] max-w-2xl mx-auto">
          5x5 隨機 Bingo 卡 — 賓客在婚宴間完成任務、連線後可以找新人領小獎品。
          下面是一張隨機抽出的卡片，按「再抽一張」可以換新的。
        </p>
      </header>

      {/* How to use */}
      <section className="card-soft p-6 sm:p-7 mb-10 bg-rouge-tint/40 ring-1 ring-rouge-soft/60">
        <h2 className="font-serif text-xl text-ink mb-3">💡 怎麼用</h2>
        <ol className="text-[14px] text-ink-soft space-y-2 leading-relaxed list-decimal list-inside marker:text-rouge">
          <li>
            <span className="text-ink font-medium">印出卡片</span> — 每桌印 5-10
            張（每位賓客拿一張或共用都可以）。
          </li>
          <li>
            <span className="text-ink font-medium">婚宴開始宣布</span> —
            主持人說：「完成連線 (橫列、直列、對角線任一條) 來主桌找新人領小禮物」。
          </li>
          <li>
            <span className="text-ink font-medium">賓客互動完成任務</span> —
            敬酒、拍照、聊天的同時自然完成。
          </li>
          <li>
            <span className="text-ink font-medium">建議獎品</span> — 星巴克禮券、迷你盆栽、新人合照磁鐵。
          </li>
        </ol>
      </section>

      <BingoCard />

      {/* Print tips */}
      <section className="card-soft p-6 sm:p-7 mt-10">
        <h2 className="font-serif text-xl text-ink mb-3">🖨️ 列印與發放小技巧</h2>
        <ul className="text-[13.5px] text-ink-soft space-y-2 leading-relaxed list-disc list-inside marker:text-rouge">
          <li>
            <span className="text-ink">每桌準備 5-10 張不同的卡</span> —
            按「再抽一張」可換不同組合，分別印出。
          </li>
          <li>
            <span className="text-ink">建議 A5 大小</span> — 比 A4
            小一點，可以剛好放在桌上不擋餐具。
          </li>
          <li>
            <span className="text-ink">背面印上新人感謝詞</span> —
            「謝謝你來參加我們的婚禮 ❤️」+ QR Code 連結你的婚禮網站。
          </li>
          <li>
            <span className="text-ink">配合即時照片牆效果加倍</span> —
            Bingo 卡上有「上傳照片」格子的話，可直接連到照片牆 QR Code。
          </li>
        </ul>
      </section>

      {/* Cross-links */}
      <section className="card-soft p-6 sm:p-8 mt-10 text-center bg-gradient-to-br from-gold-soft/40 to-rouge-tint/30">
        <h2 className="font-serif text-2xl text-ink mb-2">搭配使用效果加倍</h2>
        <div className="flex flex-wrap gap-3 justify-center mt-5">
          <Link
            href="/learn/wedding-day-games"
            className="pill pill-rouge hover:opacity-80"
          >
            🎉 婚禮當天闖關包
          </Link>
          <Link href="/jewelry-style" className="pill pill-gold hover:opacity-80">
            💎 找你的婚戒風格
          </Link>
          <Link href="/dress-style" className="pill pill-plum hover:opacity-80">
            👗 找你的婚紗風格
          </Link>
        </div>
      </section>
    </main>
  );
}
