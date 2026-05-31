"use client";

/**
 * Floating autosave status bar for the website editor.
 *
 * Surfaces the editor-wide save status in the bottom-right corner. Always
 * visible (low-contrast when idle, prominent on dirty/error) so the user
 * never has to wonder "did it save?". The "立即儲存全部" button is the
 * insurance escape hatch the user explicitly asked for.
 */

import { useEffect, useState } from "react";
import { useAutoSaveCoordinator } from "./autosave-context";
import { cn } from "@/lib/utils";

function timeAgoTW(date: Date | null): string {
  if (!date) return "";
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 5) return "剛剛";
  if (diffSec < 60) return `${diffSec} 秒前`;
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min} 分鐘前`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} 小時前`;
  return date.toLocaleString("zh-TW");
}

export function SaveStatusBar() {
  const {
    globalStatus,
    pendingCount,
    errorSections,
    blockedSections,
    lastSavedAt,
    saveAll,
    isSavingAll,
  } = useAutoSaveCoordinator();

  // Re-render only when the "X 秒前 / X 分鐘前" text would actually change.
  // We schedule one timeout per visible step instead of a constant interval,
  // saving ~12 wasted renders per minute when the page is idle.
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!lastSavedAt) return;
    if (globalStatus !== "saved" && globalStatus !== "idle") return;
    let cancelled = false;
    const schedule = () => {
      const ageMs = Date.now() - lastSavedAt.getTime();
      // 0–60s: refresh every 5s; 60s–1h: refresh every 60s; >1h: every 30min.
      const delay =
        ageMs < 60_000 ? 5_000 : ageMs < 3_600_000 ? 60_000 : 1_800_000;
      const id = window.setTimeout(() => {
        if (cancelled) return;
        setTick((t) => t + 1);
        schedule();
      }, delay);
      return id;
    };
    const id = schedule();
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, [lastSavedAt, globalStatus]);

  const variant =
    globalStatus === "error"
      ? "error"
      : globalStatus === "blocked"
        ? "blocked"
        : globalStatus === "saving" || isSavingAll
          ? "saving"
          : globalStatus === "dirty"
            ? "dirty"
            : "idle";

  const label = (() => {
    if (isSavingAll) return "正在儲存全部變更…";
    if (globalStatus === "saving") return "自動儲存中…";
    if (globalStatus === "error") {
      const n = errorSections.length;
      return n > 1 ? `${n} 個區段儲存失敗` : `「${errorSections[0]}」儲存失敗`;
    }
    if (globalStatus === "blocked") {
      const names = blockedSections.join("、");
      return `${names} 欄位需修正`;
    }
    if (globalStatus === "dirty") {
      return `有 ${pendingCount} 處變更尚未儲存`;
    }
    // saved or idle
    return lastSavedAt
      ? `已儲存 ${timeAgoTW(lastSavedAt)}`
      : "全部已儲存";
  })();

  const showAction =
    !isSavingAll &&
    (globalStatus === "dirty" || globalStatus === "error");

  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6 print:hidden">
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "flex items-center gap-3 px-4 py-2.5 rounded-full shadow-[var(--shadow-soft)] border text-sm transition-all backdrop-blur-sm",
          variant === "idle" &&
            "bg-white/90 border-line text-ink-soft",
          variant === "saving" &&
            "bg-white border-rouge/40 text-rouge-deep",
          variant === "dirty" &&
            "bg-paper border-rouge text-rouge-deep shadow-[var(--shadow-soft)]",
          variant === "error" &&
            "bg-white border-red-500/60 text-red-700",
          variant === "blocked" &&
            "bg-white border-amber-500/70 text-amber-800",
        )}
      >
        <StatusDot variant={variant} />
        <span className="font-medium whitespace-nowrap max-w-[60vw] sm:max-w-md truncate">
          {label}
        </span>
        {showAction && (
          <button
            type="button"
            onClick={() => void saveAll()}
            disabled={isSavingAll}
            className={cn(
              "px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors",
              variant === "error"
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-rouge text-white hover:bg-rouge-deep",
              isSavingAll && "opacity-60 cursor-not-allowed",
            )}
          >
            {globalStatus === "error" ? "重試" : "立即儲存全部"}
          </button>
        )}
      </div>
    </div>
  );
}

function StatusDot({
  variant,
}: {
  variant: "idle" | "saving" | "dirty" | "error" | "blocked";
}) {
  if (variant === "saving") {
    return (
      <span
        className="inline-block w-2.5 h-2.5 rounded-full bg-rouge animate-pulse"
        aria-hidden
      />
    );
  }
  if (variant === "dirty") {
    return (
      <span
        className="inline-block w-2.5 h-2.5 rounded-full bg-rouge"
        aria-hidden
      />
    );
  }
  if (variant === "error") {
    return (
      <span
        className="inline-block w-2.5 h-2.5 rounded-full bg-red-600"
        aria-hidden
      />
    );
  }
  if (variant === "blocked") {
    return (
      <span
        className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500"
        aria-hidden
      />
    );
  }
  // idle / saved
  return (
    <span
      className="inline-block w-2.5 h-2.5 rounded-full bg-jade"
      aria-hidden
    />
  );
}

/**
 * Subtle per-section status pill — rendered inline next to section titles
 * so users see the local save state right where they're typing without
 * looking at the floating bar.
 */
export function SectionStatusPill({
  status,
  isDirty,
}: {
  status: import("@/lib/use-autosave").AutoSaveStatus;
  isDirty: boolean;
}) {
  if (status === "saving") {
    return (
      <span className="text-xs text-rouge font-medium flex items-center gap-1.5">
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-rouge animate-pulse" />
        儲存中…
      </span>
    );
  }
  if (status === "saved") {
    return (
      <span className="text-xs text-jade font-medium flex items-center gap-1.5">
        ✓ 已儲存
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="text-xs text-red-600 font-medium flex items-center gap-1.5">
        ⚠ 儲存失敗
      </span>
    );
  }
  if (status === "blocked") {
    return (
      <span className="text-xs text-amber-700 font-medium flex items-center gap-1.5">
        ● 欄位需修正
      </span>
    );
  }
  if (isDirty) {
    return (
      <span className="text-xs text-ink-soft flex items-center gap-1.5">
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-ink-mute" />
        等待自動儲存…
      </span>
    );
  }
  return null;
}
