"use client";

import { useCallback } from "react";
import { ELDER_COOKIE } from "@/lib/elder-mode-constants";

/**
 * 浮動切換按鈕 — 寫入 / 清除 wd_elder cookie 後刷新頁面，
 * 讓 server-side layout 重新讀取 cookie 並切換 data-elder。
 */
export function ElderModeToggle({ active }: { active: boolean }) {
  const toggle = useCallback(() => {
    const maxAge = 60 * 60 * 24 * 365; // 1 year
    if (active) {
      // Clear cookie
      document.cookie = `${ELDER_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
    } else {
      document.cookie = `${ELDER_COOKIE}=1; path=/; max-age=${maxAge}; SameSite=Lax`;
    }
    window.location.reload();
  }, [active]);

  return (
    <button
      type="button"
      onClick={toggle}
      className="wd-elder-toggle"
      aria-pressed={active}
      title={
        active
          ? "目前是長輩友善檢視 (字大、對比高)，點擊回到標準檢視"
          : "切換到長輩友善檢視 (字大、對比高)"
      }
    >
      <span aria-hidden style={{ fontSize: "1.15em", lineHeight: 1 }}>
        {active ? "👵" : "🔍"}
      </span>
      <span>{active ? "標準檢視" : "字體放大"}</span>
    </button>
  );
}
