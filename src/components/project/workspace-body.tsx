"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ProjectSideNav } from "@/components/project/project-nav";

const MIN_WIDTH = 56;   // icon-only mode floor
const COMPACT_THRESHOLD = 130;  // below this → icon-only
const DEFAULT_WIDTH = 240;
const MAX_WIDTH = 380;

/**
 * Resizable sidebar + main content frame for project workspaces.
 *
 * Behavior:
 * - Sidebar width persists in localStorage (per project base).
 * - Dragging the divider updates width with 60fps rAF throttle.
 * - When width drops below COMPACT_THRESHOLD, sidebar auto-collapses
 *   to icon-only mode.
 * - Double-click the divider → reset to DEFAULT_WIDTH.
 * - Below lg breakpoint, the sidebar is hidden (mobile nav lives in the
 *   top header). Resizer hidden too.
 */
export function WorkspaceBody({
  base,
  children,
}: {
  base: string;
  children: React.ReactNode;
}) {
  const storageKey = `wd_nav_width_${base}`;
  const [width, setWidth] = useState<number>(DEFAULT_WIDTH);
  const [hydrated, setHydrated] = useState(false);
  const [dragging, setDragging] = useState(false);
  const startRef = useRef<{ x: number; w: number } | null>(null);
  const rafRef = useRef<number | null>(null);
  const latestRef = useRef<number>(DEFAULT_WIDTH);

  // Restore width
  useEffect(() => {
    setHydrated(true);
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const n = Number(raw);
        if (Number.isFinite(n) && n >= MIN_WIDTH && n <= MAX_WIDTH) {
          setWidth(n);
          latestRef.current = n;
        }
      }
    } catch {
      /* ignore */
    }
  }, [storageKey]);

  // Commit width to localStorage (debounced via rAF on drag end)
  function commit(w: number) {
    try {
      window.localStorage.setItem(storageKey, String(w));
    } catch {
      /* ignore */
    }
  }

  const onMouseMove = useCallback((e: MouseEvent) => {
    if (!startRef.current) return;
    const dx = e.clientX - startRef.current.x;
    let next = startRef.current.w + dx;
    if (next < MIN_WIDTH) next = MIN_WIDTH;
    if (next > MAX_WIDTH) next = MAX_WIDTH;
    latestRef.current = next;
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(() => {
        setWidth(latestRef.current);
        rafRef.current = null;
      });
    }
  }, []);

  const onMouseUp = useCallback(() => {
    setDragging(false);
    startRef.current = null;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    commit(latestRef.current);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", onMouseUp);
  }, [onMouseMove]);

  function onMouseDown(e: React.MouseEvent) {
    if (e.button !== 0) return;
    e.preventDefault();
    startRef.current = { x: e.clientX, w: width };
    setDragging(true);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  }

  function onDoubleClick() {
    setWidth(DEFAULT_WIDTH);
    latestRef.current = DEFAULT_WIDTH;
    commit(DEFAULT_WIDTH);
  }

  // Keyboard support — left/right arrows when focused
  function onKeyDown(e: React.KeyboardEvent) {
    let next = width;
    if (e.key === "ArrowLeft") next = Math.max(MIN_WIDTH, width - 16);
    else if (e.key === "ArrowRight") next = Math.min(MAX_WIDTH, width + 16);
    else if (e.key === "Home") next = MIN_WIDTH;
    else if (e.key === "End") next = MAX_WIDTH;
    else if (e.key === "Enter") next = DEFAULT_WIDTH;
    else return;
    e.preventDefault();
    setWidth(next);
    latestRef.current = next;
    commit(next);
  }

  const compact = width < COMPACT_THRESHOLD;

  return (
    <div className="flex-1 flex">
      <aside
        className="hidden lg:block flex-shrink-0 border-r border-line bg-paper/60 sticky top-12 self-start h-[calc(100vh-3rem)] overflow-y-auto wd-thin-scroll"
        style={{ width: hydrated ? width : DEFAULT_WIDTH }}
        aria-label="專案導覽"
      >
        <ProjectSideNav base={base} compact={compact} />
      </aside>

      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="調整側欄寬度"
        aria-valuemin={MIN_WIDTH}
        aria-valuemax={MAX_WIDTH}
        aria-valuenow={width}
        tabIndex={0}
        onMouseDown={onMouseDown}
        onDoubleClick={onDoubleClick}
        onKeyDown={onKeyDown}
        data-dragging={dragging || undefined}
        className="wd-resizer hidden lg:block sticky top-12 self-start h-[calc(100vh-3rem)] outline-none focus-visible:ring-2 focus-visible:ring-rouge-soft"
        title="拖曳調整寬度 · 雙擊重設"
      />

      <main className="flex-1 min-w-0">
        <div className="mx-auto max-w-5xl px-4 sm:px-8 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
