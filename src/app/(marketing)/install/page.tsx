import Link from "next/link";

export const metadata = { title: "把 WeddingDoor 裝到手機上" };

type Step = { num: string; title: string; body: string };

const IOS_STEPS: Step[] = [
  {
    num: "01",
    title: "用 Safari 打開",
    body: "iOS 必須用 Safari（不能用 LINE / Chrome / Edge 內建瀏覽器），不然無法「加入主畫面」。",
  },
  {
    num: "02",
    title: "點工具列「分享」按鈕",
    body: "螢幕下方（或頂部）有一個往上箭頭⬆︎的圖示，那是分享按鈕。",
  },
  {
    num: "03",
    title: "往下捲找「加入主畫面」",
    body: "在分享選單列表中往下捲動，找到「加入主畫面」（A2HS）。",
  },
  {
    num: "04",
    title: "改名稱、按右上「加入」",
    body: "名稱會自動填上 WeddingDoor，可改成「我的婚禮」之類的。按右上「加入」完成。",
  },
];

const ANDROID_STEPS: Step[] = [
  {
    num: "01",
    title: "用 Chrome 打開",
    body: "Android 用 Chrome 體驗最佳，Samsung Internet、Edge 也可以。",
  },
  {
    num: "02",
    title: "點右上選單「︙」",
    body: "Chrome 右上角的三點選單。",
  },
  {
    num: "03",
    title: "選「加到主畫面」或「安裝應用程式」",
    body: "依瀏覽器版本顯示文字略不同，選最像這兩個的選項。",
  },
  {
    num: "04",
    title: "確認名稱、安裝",
    body: "確認 app 名稱，按「安裝」，完成後桌面就會有 WeddingDoor 圖示。",
  },
];

const FEATURES: { icon: string; title: string; body: string }[] = [
  {
    icon: "⚡",
    title: "秒開",
    body: "比 LINE 內建瀏覽器快 3-5 倍，秒打開即看到所有專案。",
  },
  {
    icon: "📡",
    title: "離線可看",
    body: "已開過的頁面在沒網路時仍可開啟（建立 / 編輯需要連線）。",
  },
  {
    icon: "🔔",
    title: "未來支援推播",
    body: "下一版會加入「婚禮日倒數提醒、賓客回覆通知」。",
  },
  {
    icon: "🏠",
    title: "獨立 app 視窗",
    body: "從桌面開不會出現 Safari 工具列，跟原生 app 一模一樣。",
  },
];

export default function InstallPage() {
  return (
    <article>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-tint">
        <div className="absolute inset-0 bg-paper-grain opacity-70 pointer-events-none" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 pt-16 pb-12 text-center flex flex-col items-center">
          <span className="pill pill-rouge mb-5">✦ 加入主畫面 · Install</span>
          <h1 className="font-serif text-[2rem] sm:text-[2.6rem] leading-[1.15] tracking-tight text-ink mb-4">
            把 WeddingDoor
            <span className="text-rouge"> 裝到手機上</span>
          </h1>
          <p className="text-[16px] text-ink-soft leading-relaxed max-w-xl">
            一鍵加到手機主畫面，就像下載 App 一樣。
            <br className="hidden sm:inline" />
            不用上 App Store、不會占記憶體、改 web 時 app 也自動跟著更新。
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 pt-14 pb-6 relative z-10">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card-soft p-4 text-center">
              <div className="text-3xl mb-2" aria-hidden>{f.icon}</div>
              <div className="font-medium text-ink text-[14px]">{f.title}</div>
              <p className="text-[12px] text-ink-soft leading-relaxed mt-1">
                {f.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* iOS steps */}
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-10 relative z-10">
        <div className="card-soft p-6 sm:p-8 relative overflow-hidden">
          <span
            className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-rouge-tint/60 blur-2xl pointer-events-none"
            aria-hidden
          />
          <div className="relative">
            <div className="flex items-center gap-3 mb-5">
              <span
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-rouge-tint text-rouge-deep text-lg"
                aria-hidden
              >
                🍎
              </span>
              <div>
                <h2 className="font-serif text-xl text-ink leading-tight">
                  iPhone / iPad
                </h2>
                <p className="text-[11.5px] text-ink-mute mt-0.5">
                  Safari · 約 30 秒
                </p>
              </div>
            </div>
            <ol className="space-y-4">
              {IOS_STEPS.map((s) => (
                <li key={s.num} className="flex gap-3 items-start">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-rouge-tint text-rouge-deep flex items-center justify-center text-[12px] font-medium tabular-nums">
                    {s.num}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-ink text-[15px] leading-tight mb-0.5">
                      {s.title}
                    </div>
                    <p className="text-[13.5px] text-ink-soft leading-relaxed">
                      {s.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-6 pt-5 border-t border-line-soft text-xs text-ink-soft leading-relaxed">
              <strong className="text-ink">注意：</strong>{" "}
              iOS 16.4 以下版本的 Safari 不支援部分 PWA 功能，建議更新到最新版以獲得最佳體驗。
            </div>
          </div>
        </div>
      </section>

      {/* Android steps */}
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-10 relative z-10">
        <div className="card-soft p-6 sm:p-8 relative overflow-hidden">
          <span
            className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-jade-soft/60 blur-2xl pointer-events-none"
            aria-hidden
          />
          <div className="relative">
            <div className="flex items-center gap-3 mb-5">
              <span
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-jade-soft text-jade text-lg"
                aria-hidden
              >
                🤖
              </span>
              <div>
                <h2 className="font-serif text-xl text-ink leading-tight">
                  Android
                </h2>
                <p className="text-[11.5px] text-ink-mute mt-0.5">
                  Chrome / Samsung Internet · 約 20 秒
                </p>
              </div>
            </div>
            <ol className="space-y-4">
              {ANDROID_STEPS.map((s) => (
                <li key={s.num} className="flex gap-3 items-start">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-jade-soft text-jade flex items-center justify-center text-[12px] font-medium tabular-nums">
                    {s.num}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-ink text-[15px] leading-tight mb-0.5">
                      {s.title}
                    </div>
                    <p className="text-[13.5px] text-ink-soft leading-relaxed">
                      {s.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-6 pt-5 border-t border-line-soft text-xs text-ink-soft leading-relaxed">
              <strong className="text-ink">Tip：</strong>{" "}
              Chrome 通常會在首次造訪幾分鐘後自動跳出「加入主畫面」橫幅，不必手動操作。
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-10 relative z-10">
        <div className="card-soft p-6 sm:p-8">
          <h2 className="font-serif text-xl text-ink mb-4">常見問題</h2>
          <div className="space-y-5">
            <div>
              <h3 className="font-medium text-[14.5px] text-ink mb-1.5">
                Q：跟 App Store 下載有什麼差？
              </h3>
              <p className="text-[13px] text-ink-soft leading-relaxed">
                我們**完全不需要過 App Store 審核**——你直接從 Safari / Chrome 加入主畫面就有 app 圖示。
                所有更新會自動 sync，不必再去 App Store「更新」。也不會占太多手機儲存空間。
              </p>
            </div>
            <div>
              <h3 className="font-medium text-[14.5px] text-ink mb-1.5">
                Q：可以離線使用嗎？
              </h3>
              <p className="text-[13px] text-ink-soft leading-relaxed">
                已經開過的頁面可以在離線狀態查看（service worker 自動快取）。
                但新增 / 編輯 / 上傳照片**仍需要網路連線**。
              </p>
            </div>
            <div>
              <h3 className="font-medium text-[14.5px] text-ink mb-1.5">
                Q：iOS 找不到「加入主畫面」按鈕？
              </h3>
              <p className="text-[13px] text-ink-soft leading-relaxed">
                請確認：(1) 用的是 Safari，不是 Chrome / LINE 內建瀏覽器；
                (2) 點的是分享按鈕（往上箭頭⬆︎），不是書籤；
                (3) 在分享選單中往下捲動。
              </p>
            </div>
            <div>
              <h3 className="font-medium text-[14.5px] text-ink mb-1.5">
                Q：怎麼移除？
              </h3>
              <p className="text-[13px] text-ink-soft leading-relaxed">
                跟移除一般 app 一樣——長按 WeddingDoor 圖示 → 移除應用程式。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-3xl px-4 sm:px-6 pt-6 pb-20 relative z-10">
        <div className="rounded-2xl p-7 bg-gradient-to-br from-rouge-tint/40 via-paper-deep/30 to-plum-soft/40 border border-line-soft text-center">
          <div className="text-rouge text-2xl mb-2" aria-hidden>❀</div>
          <h2 className="font-serif text-xl text-ink mb-2">準備好了嗎？</h2>
          <p className="text-[13.5px] text-ink-soft leading-relaxed mb-5 max-w-md mx-auto">
            按照上面的步驟，30 秒內你就能在桌面有一個專屬的 WeddingDoor app 圖示。
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link
              href="/project/create"
              className="text-xs px-3 py-1.5 rounded-full bg-rouge text-paper hover:bg-rouge-deep transition-colors"
            >
              開始建立婚禮專案
            </Link>
            <Link
              href="/"
              className="text-xs px-3 py-1.5 rounded-full bg-paper border border-line text-ink-soft hover:text-rouge hover:border-rouge-soft transition-colors"
            >
              回首頁
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
}
