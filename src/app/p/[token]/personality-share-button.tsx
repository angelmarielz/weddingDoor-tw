"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Share button on the personality banner — copies share URL to clipboard
 * and shows a small preview popover with native Web Share on mobile.
 */
export function PersonalityShareButton({ viewToken }: { viewToken: string }) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);

  function shareUrl(): string {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/share/personality/${viewToken}`;
  }

  async function handleClick() {
    const url = shareUrl();
    // Prefer native Web Share on supported devices (iOS Safari, Android Chrome)
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share({
          title: "我們的婚禮性格卡",
          text: "我們的婚禮性格是…",
          url,
        });
        return;
      } catch {
        // user dismissed share sheet — fall through to copy
      }
    }
    // Fallback: copy to clipboard + show preview popover
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setOpen(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setOpen(true);
    }
  }

  return (
    <div className="relative flex-shrink-0">
      <button
        type="button"
        onClick={handleClick}
        title="分享性格卡"
        className={cn(
          "p-2 rounded-full bg-white/70 backdrop-blur border border-line-soft hover:border-rouge/40 text-ink-soft hover:text-rouge-deep transition-colors",
        )}
        aria-label="分享性格卡"
      >
        {/* share icon */}
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
          <polyline points="16 6 12 2 8 6" />
          <line x1="12" y1="2" x2="12" y2="15" />
        </svg>
      </button>

      {open && (
        <div
          role="dialog"
          className="absolute right-0 top-full mt-2 w-72 z-40 bg-paper border border-line ring-2 ring-rouge-soft/40 rounded-xl p-3 shadow-2xl"
        >
          <div className="text-[10.5px] uppercase tracking-[0.2em] text-rouge mb-1.5 font-medium">
            分享連結
          </div>
          <input
            readOnly
            value={shareUrl()}
            className="w-full text-[11px] bg-paper-deep/60 border border-line-soft rounded px-2 py-1 mb-2 truncate"
            onFocus={(e) => e.currentTarget.select()}
          />
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-ink-soft">
              {copied ? "✓ 已複製到剪貼簿" : "貼到 LINE / IG 都會帶圖"}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[11px] text-ink-mute hover:text-rouge"
            >
              關閉
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
