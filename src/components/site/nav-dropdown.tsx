"use client";

/**
 * Navigation dropdown for the site header.
 *
 * Uses the "disclosure" pattern (WAI-ARIA APG) rather than role="menu"/menuitem:
 * the trigger is a button with aria-expanded + aria-controls, and the panel
 * contains plain links. This keeps standard browsing keystrokes available
 * (screen readers won't switch to application-menu mode) and avoids the need
 * for an internal arrow-key menubar.
 *
 * Behavior:
 *  - Click toggles. Outside pointerdown closes. Escape closes and refocuses
 *    the trigger. Clicking a link closes (after letting the link's navigation
 *    handler run).
 *  - Hover open is enabled only on `(hover: hover) and (pointer: fine)` so
 *    touch + hybrid devices don't get the "tap opens via hover, second tap
 *    closes" double-tap glitch.
 *  - Hover-out close uses a 150ms delay so users can travel into the panel
 *    across the visual gap. The panel uses padding-top instead of margin to
 *    keep the hover bridge intact.
 *
 * Does not conflict with nav-progress.tsx — that listener is capture-phase
 * `click`; ours is bubble-phase `pointerdown`.
 */

import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface NavDropdownItem {
  href: string;
  label: string;
  icon: string;
}

export interface NavDropdownGroup {
  heading: string;
  items: NavDropdownItem[];
}

interface NavDropdownProps {
  label: string;
  groups: NavDropdownGroup[];
}

const HOVER_CLOSE_DELAY_MS = 150;

export function NavDropdown({ label, groups }: NavDropdownProps) {
  const [open, setOpen] = useState(false);
  const [hoverCapable, setHoverCapable] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const panelId = useId();

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  // Detect hover-capable pointer (mouse on desktop, not touch / not stylus-only).
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mql = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setHoverCapable(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, []);

  // Outside click + Escape handling, attached only while open.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const el = containerRef.current;
      if (el && !el.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Always clean up any pending close timer on unmount.
  useEffect(() => clearCloseTimer, [clearCloseTimer]);

  const handleMouseEnter = useMemo(() => {
    if (!hoverCapable) return undefined;
    return () => {
      clearCloseTimer();
      setOpen(true);
    };
  }, [hoverCapable, clearCloseTimer]);

  const handleMouseLeave = useMemo(() => {
    if (!hoverCapable) return undefined;
    return () => {
      clearCloseTimer();
      closeTimerRef.current = setTimeout(() => {
        setOpen(false);
        closeTimerRef.current = null;
      }, HOVER_CLOSE_DELAY_MS);
    };
  }, [hoverCapable, clearCloseTimer]);

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          clearCloseTimer();
          setOpen((v) => !v);
        }}
        className={cn(
          "inline-flex items-center gap-1 text-ink-soft hover:text-rouge transition-colors focus-visible:outline-none focus-visible:text-rouge",
          open && "text-rouge",
        )}
      >
        {label}
        <svg
          width="11"
          height="11"
          viewBox="0 0 12 12"
          aria-hidden="true"
          className={cn(
            "transition-transform duration-200",
            open && "rotate-180",
          )}
        >
          <path
            d="M2.5 4.5 6 8l3.5-3.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      </button>

      <div
        id={panelId}
        hidden={!open}
        // pt-2 (not mt-2 on parent) keeps the hover-bridge between trigger and
        // panel: cursor never leaves the dropdown's hit box while traveling.
        className="absolute left-1/2 top-full -translate-x-1/2 pt-2 w-[min(32rem,calc(100vw-2rem))]"
      >
        <div
          className={cn(
            "rounded-2xl border border-line-soft bg-paper/98 backdrop-blur",
            "shadow-[0_20px_44px_-22px_rgba(120,60,80,0.28),0_2px_8px_-2px_rgba(120,60,80,0.08)]",
            "origin-top transition-all duration-150",
            open
              ? "opacity-100 translate-y-0 scale-100"
              : "opacity-0 -translate-y-1 scale-[0.98] pointer-events-none",
          )}
        >
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 p-5">
            {groups.map((group) => (
              <div key={group.heading}>
                <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-ink-mute mb-2 px-2">
                  {group.heading}
                </h3>
                <ul className="space-y-0.5">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => {
                          clearCloseTimer();
                          setOpen(false);
                        }}
                        className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-[14px] text-ink-soft hover:text-rouge hover:bg-rouge-tint/60 transition-colors focus-visible:outline-none focus-visible:bg-rouge-tint/60 focus-visible:text-rouge"
                      >
                        <span
                          className="text-[15px] leading-none w-5 text-center"
                          aria-hidden="true"
                        >
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
