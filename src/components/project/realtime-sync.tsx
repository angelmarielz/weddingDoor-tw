"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

/**
 * Subscribes to /api/p/[token]/events and calls router.refresh() on changes.
 * Throttled so rapid bursts don't trigger many refreshes.
 *
 * Add <RealtimeSync token={token} /> anywhere in a project page tree to
 * enable live updates when another editor changes data.
 */
export function RealtimeSync({ token }: { token: string }) {
  const router = useRouter();
  const lastRefreshAt = useRef(0);
  const pendingRefresh = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let es: EventSource | null = null;
    let cancelled = false;

    function refreshSoon() {
      const now = Date.now();
      const sinceLast = now - lastRefreshAt.current;
      const delay = sinceLast > 600 ? 100 : 700;
      if (pendingRefresh.current) clearTimeout(pendingRefresh.current);
      pendingRefresh.current = setTimeout(() => {
        lastRefreshAt.current = Date.now();
        router.refresh();
      }, delay);
    }

    function connect() {
      if (cancelled) return;
      es = new EventSource(`/api/p/${token}/events`);
      es.addEventListener("change", refreshSoon);
      es.onerror = () => {
        // EventSource auto-reconnects; nothing to do
      };
    }

    connect();
    return () => {
      cancelled = true;
      if (pendingRefresh.current) clearTimeout(pendingRefresh.current);
      es?.close();
    };
  }, [token, router]);

  return null;
}
