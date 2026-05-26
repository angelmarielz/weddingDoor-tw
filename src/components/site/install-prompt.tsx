"use client";

import { useEffect, useState } from "react";

/**
 * Tiny install-prompt banner that:
 *  - Shows "加入主畫面" button on Chrome/Edge/Android when beforeinstallprompt fires
 *  - Shows iOS Safari instructions ("分享 → 加入主畫面") on iOS Safari
 *  - Auto-dismisses once installed; respects user dismissal via localStorage
 *
 * Never shows when the page is already running as a PWA (standalone).
 */

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "wd_pwa_dismissed_at";
const DISMISS_DAYS = 14;

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [variant, setVariant] = useState<"none" | "android" | "ios">("none");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Already installed → never show
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      // iOS Safari
      "standalone" in window.navigator &&
        (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return;

    // Dismissed recently → skip
    const dismissed = localStorage.getItem(DISMISS_KEY);
    if (dismissed) {
      const days = (Date.now() - Number(dismissed)) / (1000 * 60 * 60 * 24);
      if (days < DISMISS_DAYS) return;
    }

    // iOS Safari detection (no beforeinstallprompt support there)
    const ua = window.navigator.userAgent;
    const isIOS = /iPad|iPhone|iPod/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
    if (isIOS) {
      setVariant("ios");
      // delay so it doesn't pop the moment users land
      const t = setTimeout(() => setOpen(true), 4000);
      return () => clearTimeout(t);
    }

    // Chrome / Edge / Android beforeinstallprompt
    const onBefore = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setVariant("android");
      setOpen(true);
    };
    const onInstalled = () => {
      setOpen(false);
      setDeferredPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onBefore);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBefore);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  function dismiss() {
    setOpen(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {}
  }

  async function install() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setOpen(false);
      setDeferredPrompt(null);
    } else {
      dismiss();
    }
  }

  if (!open || variant === "none") return null;

  return (
    <div
      className="fixed z-50 bottom-24 sm:bottom-5 left-4 right-4 sm:left-auto sm:right-24 sm:max-w-sm pointer-events-none"
      role="dialog"
      aria-label="加入主畫面提示"
    >
      <div className="pointer-events-auto bg-paper border border-line rounded-2xl shadow-2xl p-4 flex gap-3 items-start">
        <span
          className="flex-shrink-0 w-10 h-10 rounded-xl bg-rouge text-paper flex items-center justify-center font-serif text-lg"
          aria-hidden
        >
          囍
        </span>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm leading-tight mb-1">
            把 WeddingDoor 加入主畫面
          </div>
          {variant === "android" ? (
            <p className="text-[12px] text-ink-soft leading-relaxed mb-3">
              像 App 一樣使用，秒開、可離線查看。
            </p>
          ) : (
            <p className="text-[12px] text-ink-soft leading-relaxed mb-2">
              點下方 Safari 工具列的{" "}
              <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-paper-deep text-[10px] mx-0.5">
                ⬆︎
              </span>
              <strong className="text-ink">「分享」</strong>，再選{" "}
              <strong className="text-ink">「加入主畫面」</strong>。
            </p>
          )}
          <div className="flex gap-2 items-center">
            {variant === "android" && (
              <button
                type="button"
                onClick={install}
                className="text-[12px] px-3 py-1.5 rounded-full bg-rouge text-paper hover:bg-rouge-deep transition-colors"
              >
                加入主畫面
              </button>
            )}
            <button
              type="button"
              onClick={dismiss}
              className="text-[12px] px-3 py-1.5 rounded-full bg-paper border border-line text-ink-soft hover:text-rouge hover:border-rouge-soft transition-colors"
            >
              {variant === "ios" ? "知道了" : "晚點再說"}
            </button>
            <a
              href="/install"
              className="text-[11px] text-ink-mute hover:text-rouge transition-colors ml-1"
            >
              詳細教學 →
            </a>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="關閉"
          className="text-ink-mute hover:text-rouge text-xl leading-none -mt-1"
        >
          ×
        </button>
      </div>
    </div>
  );
}
