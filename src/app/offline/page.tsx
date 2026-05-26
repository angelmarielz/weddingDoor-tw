"use client";

export default function OfflinePage() {
  return (
    <main className="flex-1 mx-auto max-w-md px-6 py-24 text-center">
      <div
        className="mx-auto mb-6 w-16 h-16 rounded-2xl bg-rouge text-paper flex items-center justify-center font-serif text-2xl"
        aria-hidden
      >
        囍
      </div>
      <h1 className="font-serif text-2xl mb-3">目前離線中</h1>
      <p className="text-ink-soft leading-relaxed text-[15px] mb-8">
        看起來網路斷了。已快取的頁面仍可以打開，
        <br />
        其他內容請等網路恢復後重新整理。
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="px-4 py-2 rounded-md bg-rouge text-paper text-sm hover:bg-rouge-deep transition-colors"
      >
        重新嘗試連線
      </button>
    </main>
  );
}
