"use client";

/**
 * Client wrapper that lazy-loads `<FlowCanvas>` via `next/dynamic({ ssr: false })`.
 *
 * Why this exists:
 *   - `reactflow` (+ its CSS) is ~120–150 KB gzipped of JS plus styles.
 *   - The component is browser-only — its provider does a lot of DOM
 *     measurement work that wastes server CPU and breaks streaming.
 *   - Dropping it into a separate client chunk lets the rest of the
 *     `/p/[token]/flow` route render the toolbar shell + skeleton first,
 *     then hydrate the heavy graph once its bundle arrives.
 */

import dynamic from "next/dynamic";
import type { WdFlow } from "@/lib/flow-builder";

const FlowCanvas = dynamic(
  () => import("./flow-canvas").then((m) => m.FlowCanvas),
  {
    ssr: false,
    loading: () => (
      <div
        className="relative w-full h-[calc(100vh-7rem)] sm:h-[calc(100vh-6rem)] rounded-2xl border border-line bg-paper/60 overflow-hidden flex items-center justify-center"
        aria-busy="true"
        aria-label="流程圖載入中"
      >
        <div className="text-center">
          <div className="text-rouge animate-pulse text-sm font-medium">
            流程圖載入中…
          </div>
          <div className="text-[11px] text-ink-mute mt-1.5">
            正在準備互動畫布
          </div>
        </div>
      </div>
    ),
  },
);

export function FlowCanvasLazy({ token, flow }: { token: string; flow: WdFlow }) {
  return <FlowCanvas token={token} flow={flow} />;
}
