import { cookies } from "next/headers";
import { ELDER_COOKIE } from "@/lib/elder-mode-constants";

/**
 * 長輩友善檢視模式 (Elder-friendly view) 的伺服器端讀取。
 *
 * 公開頁面 (`/w/[slug]`, `/invite/[rsvpToken]`, `/r/[rsvpToken]`) 會：
 * 1. 在 server 側讀此 cookie，把結果傳給 layout component
 * 2. 在根 div 加上 `data-elder={value}`，CSS 看到後套用更大字體 / 更高對比
 * 3. 顯示一個浮動切換按鈕，使用者點擊後 client side 寫入 cookie 並重整
 *
 * Cookie 保留 1 年。同一域名下所有公開頁面共用，使用者選了一次就會記住。
 */
export { ELDER_COOKIE };

/** 從 request cookie 讀取目前是否啟用長輩模式 */
export async function getElderMode(): Promise<boolean> {
  const jar = await cookies();
  return jar.get(ELDER_COOKIE)?.value === "1";
}

