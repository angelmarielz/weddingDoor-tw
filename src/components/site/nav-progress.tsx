"use client";

/**
 * Global navigation loading indicator.
 *
 * - Top progress bar (gradient rouge → plum → gold) that animates while a
 *   client-side navigation is in flight.
 * - Small "載入中…" pill with role=status / aria-live=polite so screen readers
 *   and elder-friendly mode users get a clear textual hint too.
 *
 * Pattern:
 *  - Capture-phase document click listener picks up <a> clicks. Capture is
 *    intentional: Next.js <Link> calls e.preventDefault() in its own onClick
 *    handler (which runs during the bubble phase at the React root), so a
 *    bubble-phase listener on document would see `defaultPrevented === true`
 *    on every Link click and miss them. Capture phase fires before React's
 *    synthetic dispatch, so we always see the original click. We then filter
 *    to same-origin internal links that actually change the pathname.
 *  - `usePathname()` change ends the pending state (width → 100%, then fades).
 *  - 100ms CSS appearance delay means fast prefetched navs don't flash.
 *  - 20s safety reset in case nav never resolves.
 *  - Respects prefers-reduced-motion.
 *
 * Notes:
 *  - We intentionally do NOT track useSearchParams() — that would force a
 *    client-side bailout (Next 16) and bloats the tree. Pathname-only is
 *    enough because we also skip clicks where the pathname does not change.
 *  - Programmatic navigations via router.push() inside event handlers are not
 *    detected. The safety timer ensures the bar never gets stuck if some
 *    other route change happens; in the common case nothing visible breaks.
 */

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Phase = "idle" | "pending" | "complete";

const TRICKLE_INTERVAL_MS = 240;
const SAFETY_TIMEOUT_MS = 20000;
const COMPLETE_FADE_MS = 320;

export function NavProgress() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);

  const trickleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phaseRef = useRef<Phase>("idle");
  const lastPathnameRef = useRef<string | null>(pathname);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const clearTrickle = useCallback(() => {
    if (trickleTimer.current) {
      clearTimeout(trickleTimer.current);
      trickleTimer.current = null;
    }
  }, []);
  const clearComplete = useCallback(() => {
    if (completeTimer.current) {
      clearTimeout(completeTimer.current);
      completeTimer.current = null;
    }
  }, []);
  const clearSafety = useCallback(() => {
    if (safetyTimer.current) {
      clearTimeout(safetyTimer.current);
      safetyTimer.current = null;
    }
  }, []);
  const clearAllTimers = useCallback(() => {
    clearTrickle();
    clearComplete();
    clearSafety();
  }, [clearTrickle, clearComplete, clearSafety]);

  const finishComplete = useCallback(() => {
    clearTrickle();
    clearSafety();
    setPhase("complete");
    setProgress(100);
    completeTimer.current = setTimeout(() => {
      setPhase("idle");
      setProgress(0);
    }, COMPLETE_FADE_MS);
  }, [clearTrickle, clearSafety]);

  const startPending = useCallback(() => {
    clearAllTimers();
    setPhase("pending");
    setProgress(8);
    const tick = () => {
      setProgress((p) => {
        if (p >= 90) return p;
        const inc = Math.max((90 - p) * 0.08, 0.6);
        return Math.min(p + inc, 90);
      });
      trickleTimer.current = setTimeout(tick, TRICKLE_INTERVAL_MS);
    };
    trickleTimer.current = setTimeout(tick, TRICKLE_INTERVAL_MS);
    safetyTimer.current = setTimeout(() => {
      if (phaseRef.current === "pending") finishComplete();
    }, SAFETY_TIMEOUT_MS);
  }, [clearAllTimers, finishComplete]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      // NOTE: We do NOT bail on event.defaultPrevented here. Next.js <Link>
      // calls preventDefault() in its onClick handler to take over routing,
      // which would otherwise cause us to skip every internal link click.
      // Running in the capture phase (see addEventListener below) ensures
      // we see the click before any handler can preventDefault anyway.
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href) return;
      if (
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("javascript:")
      ) {
        return;
      }
      if (anchor.hasAttribute("download")) return;
      const linkTarget = anchor.getAttribute("target");
      if (linkTarget && linkTarget !== "" && linkTarget !== "_self") return;

      let resolved: URL;
      try {
        resolved = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (resolved.origin !== window.location.origin) return;
      // Same pathname → router won't navigate to a new page; skip.
      if (resolved.pathname === window.location.pathname) return;

      startPending();
    }
    // Capture phase: run before React's delegated handlers (e.g. Next Link)
    // so we always see the click regardless of preventDefault / stopPropagation.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [startPending]);

  useEffect(() => {
    if (lastPathnameRef.current !== pathname) {
      lastPathnameRef.current = pathname;
      if (phaseRef.current === "pending") {
        finishComplete();
      }
    }
  }, [pathname, finishComplete]);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const showPill = phase === "pending";

  return (
    <>
      <div
        aria-hidden
        className={cn(
          "wd-nav-progress-track",
          phase !== "idle" && "wd-nav-progress-track--visible",
        )}
      >
        <div
          role="progressbar"
          aria-label="頁面載入進度"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          className={cn(
            "wd-nav-progress-bar",
            phase === "pending" && "wd-nav-progress-bar--pending",
            phase === "complete" && "wd-nav-progress-bar--complete",
          )}
          style={{ width: `${progress}%` }}
        />
      </div>

      <div
        role="status"
        aria-live="polite"
        className={cn(
          "wd-nav-progress-pill",
          showPill && "wd-nav-progress-pill--visible",
        )}
      >
        <span className="wd-nav-progress-pill-dot" aria-hidden />
        <span>載入中…</span>
      </div>
    </>
  );
}
