/**
 * Shared constants between server (elder-mode.ts uses `cookies()` from
 * next/headers — server-only) and client (elder-mode-toggle.tsx).
 *
 * Keeping the constant here avoids client components transitively importing
 * `next/headers` which is server-only.
 */
export const ELDER_COOKIE = "wd_elder";
