"use client";

import { Button } from "@/components/ui/button";

export function IntroStep({
  onStart,
  hasResumeData,
  onResetData,
}: {
  onStart: () => void;
  hasResumeData: boolean;
  onResetData: () => void;
}) {
  return (
    <div className="text-center">
      <div
        className="mx-auto w-20 h-20 rounded-3xl bg-gradient-to-br from-rouge to-rouge-deep text-paper flex items-center justify-center text-3xl font-serif mb-6 shadow-[var(--shadow-soft)]"
        aria-hidden
      >
        囍
      </div>

      <span className="pill pill-rouge mb-5 inline-block">✦ 婚禮性格測驗</span>
      <h1 className="font-serif text-[2.2rem] sm:text-[2.8rem] leading-[1.15] tracking-tight text-ink mb-4">
        花 3 分鐘，
        <br className="sm:hidden" />
        算出你們是哪一型新人
      </h1>
      <p className="text-[15px] sm:text-[16px] text-ink-soft leading-relaxed max-w-md mx-auto mb-8">
        14 個問題，從場地偏好到預算來源。
        <br />
        結束後我們會自動幫你建好整個婚禮空間：
        <br />
        <strong className="text-ink">事件、預算、待辦、性格卡</strong>，全部預填好。
      </p>

      <div className="grid sm:grid-cols-3 gap-3 max-w-md mx-auto mb-10">
        <div className="card-soft p-4 text-left">
          <div className="text-rouge text-2xl mb-2" aria-hidden>
            🎴
          </div>
          <div className="text-[13px] font-medium text-ink mb-1">
            專屬性格卡
          </div>
          <div className="text-[11.5px] text-ink-soft leading-relaxed">
            6 種婚禮類型對應
          </div>
        </div>
        <div className="card-soft p-4 text-left">
          <div className="text-plum text-2xl mb-2" aria-hidden>
            💰
          </div>
          <div className="text-[13px] font-medium text-ink mb-1">
            預算自動分配
          </div>
          <div className="text-[11.5px] text-ink-soft leading-relaxed">
            場地、攝影、禮服…按比例
          </div>
        </div>
        <div className="card-soft p-4 text-left">
          <div className="text-jade text-2xl mb-2" aria-hidden>
            ✅
          </div>
          <div className="text-[13px] font-medium text-ink mb-1">
            針對性提醒
          </div>
          <div className="text-[11.5px] text-ink-soft leading-relaxed">
            戶外 + 雨備、父母 + 協調…
          </div>
        </div>
      </div>

      <Button onClick={onStart} size="lg" className="min-w-[200px]">
        開始測驗
      </Button>

      <div className="mt-5 flex items-center justify-center gap-3 flex-wrap text-[11px] text-ink-mute">
        <span>3 分鐘 ・ 12-14 題</span>
        <span>・</span>
        <a
          href="/project/wizard/dual"
          className="hover:text-plum-deep transition-colors text-plum-deep"
        >
          👫 想和另一半一起做？開啟雙人模式 →
        </a>
        <span>・</span>
        <a href="/project/create" className="hover:text-rouge transition-colors">
          跳過測驗，直接建立空白專案 →
        </a>
      </div>

      {hasResumeData && (
        <div className="mt-6 inline-flex items-center gap-2 text-[11.5px] text-ink-soft bg-rouge-tint/40 px-3 py-1.5 rounded-full border border-rouge-soft/40">
          <span>⏱</span>
          <span>偵測到之前未完成的測驗</span>
          <button
            type="button"
            onClick={onResetData}
            className="text-rouge underline ml-1"
          >
            重新開始
          </button>
        </div>
      )}
    </div>
  );
}
