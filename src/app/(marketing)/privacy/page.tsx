import Link from "next/link";

export const metadata = {
  title: "隱私權政策",
  description:
    "WeddingDoor 隱私權政策 — 我們收集什麼資料、怎麼使用、怎麼保護、你的權利。",
};

const SECTIONS: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: "intro",
    title: "前言",
    body: (
      <>
        <p>
          WeddingDoor（以下簡稱「本服務」）由獨立開發者維護，提供台灣新人籌備婚禮所需的線上工具。
          我們相信婚禮資訊高度敏感，因此把隱私保護當作核心設計原則。
        </p>
        <p>
          本政策說明我們**收集什麼**、**不收集什麼**、**如何使用**這些資料、
          以及你有哪些**法律與實務權利**。如有疑問，請寄信至{" "}
          <a
            href="mailto:privacy@example.tw"
            className="text-rouge hover:underline"
          >
            privacy@example.tw
          </a>
          。
        </p>
        <p className="text-xs text-ink-soft">
          最後更新：2026 年 5 月 26 日
        </p>
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "我們收集什麼",
    body: (
      <>
        <h4 className="font-medium text-ink mt-3 mb-1">必要資料</h4>
        <ul className="list-disc pl-5 space-y-1 mb-3">
          <li>
            <strong className="text-ink">匿名專案</strong>：
            你建立的婚禮資料（新人姓名、日期、地點、賓客、預算、紅包、流程…）。
            完全由你輸入，我們不主動取得。
          </li>
          <li>
            <strong className="text-ink">帳號（選填）</strong>：Email、密碼雜湊
            （bcrypt，不可逆）、暱稱（如有填）。
          </li>
          <li>
            <strong className="text-ink">技術日誌</strong>：IP、User-Agent、造訪時間，
            僅用於除錯與安全防護（如 rate limiting）。
          </li>
        </ul>

        <h4 className="font-medium text-ink mt-3 mb-1">不收集</h4>
        <ul className="list-disc pl-5 space-y-1">
          <li>不要求填寫身分證、生日、地址、信用卡等敏感個資</li>
          <li>不安裝第三方追蹤腳本（如 Google Analytics、Facebook Pixel）</li>
          <li>不追蹤使用者的跨網站瀏覽行為</li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use",
    title: "我們怎麼使用這些資料",
    body: (
      <>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-ink">提供服務本身</strong>：
            把你輸入的賓客 / 預算 / 紅包等資料存到資料庫，讓你下次打開仍看得到。
          </li>
          <li>
            <strong className="text-ink">即時協作</strong>：
            當雙方家人同時編輯時，透過 SSE 把更新推送給對方。
          </li>
          <li>
            <strong className="text-ink">RSVP 收集</strong>：
            賓客填寫的回函會關連到你的賓客名單上。
          </li>
          <li>
            <strong className="text-ink">登入驗證</strong>：
            如果你註冊了帳號，用 Email 與密碼雜湊驗證身份。
          </li>
        </ul>
        <p className="mt-3 text-rouge-deep font-medium">
          我們不會把你的資料賣給廠商、不會用作廣告投放、不會分享給第三方。
        </p>
      </>
    ),
  },
  {
    id: "vendors",
    title: "廠商目錄的處理方式",
    body: (
      <>
        <p>
          廠商目錄的資料全部是<strong className="text-ink">公開資訊</strong>
          或<strong className="text-ink">廠商自願提交</strong>。
          當你瀏覽廠商頁面時，**我們不會把你的個資轉介給廠商**。
          想接觸某家廠商，請直接打電話或寫信給對方。
        </p>
        <p>
          「加入到我的婚禮預算」功能只會在你**本機**的專案中記錄該廠商，
          不會通知廠商「有人對你有興趣」。
        </p>
      </>
    ),
  },
  {
    id: "storage",
    title: "資料儲存與保護",
    body: (
      <>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-ink">資料庫</strong>：PostgreSQL，部署於台灣 / 亞洲區
          </li>
          <li>
            <strong className="text-ink">傳輸加密</strong>：所有連線強制 HTTPS / TLS 1.2+
          </li>
          <li>
            <strong className="text-ink">密碼</strong>：使用 bcrypt（10 rounds）雜湊，
            我們**永遠看不到你的明文密碼**
          </li>
          <li>
            <strong className="text-ink">Edit Token</strong>：22 字元隨機字串，
            無法被猜中或暴力破解
          </li>
          <li>
            <strong className="text-ink">照片上傳</strong>：存放於 Cloudflare R2，
            連結為**不公開**的長隨機 URL
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "retention",
    title: "保留期限",
    body: (
      <>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-ink">匿名專案</strong>：永久保留，
            直到你主動刪除（在「專案設定」頁有刪除按鈕）
          </li>
          <li>
            <strong className="text-ink">帳號</strong>：直到你登入並要求刪除為止
          </li>
          <li>
            <strong className="text-ink">登入 Session</strong>：30 天到期自動清除
          </li>
          <li>
            <strong className="text-ink">技術日誌</strong>：90 天後自動刪除
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "rights",
    title: "你的權利",
    body: (
      <>
        <p>依據《個人資料保護法》，你隨時可以：</p>
        <ul className="list-disc pl-5 space-y-1.5 mt-2">
          <li>**查詢**你的個資（登入後可直接看）</li>
          <li>**更正**錯誤資料（在 UI 上直接編輯）</li>
          <li>**匯出**你的資料（賓客名單支援 CSV 匯出，其他模組可寄信申請）</li>
          <li>**刪除**你的資料（專案設定頁的「刪除專案」按鈕，或帳號設定的「刪除帳號」）</li>
          <li>**拒絕**繼續處理你的資料（停止使用即可）</li>
        </ul>
        <p className="mt-3">
          如果想行使上述權利但 UI 上找不到方法，請寄信至{" "}
          <a
            href="mailto:privacy@example.tw"
            className="text-rouge hover:underline"
          >
            privacy@example.tw
          </a>
          ，我們會在 7 個工作天內回覆。
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookie 與本機儲存",
    body: (
      <>
        <p>
          我們僅使用<strong className="text-ink">必要 Cookie</strong>：
        </p>
        <ul className="list-disc pl-5 space-y-1.5 mt-2">
          <li>
            <code className="bg-paper-deep px-1.5 py-0.5 rounded text-xs">wd_session</code>
            ：登入 session，30 天到期，HttpOnly
          </li>
        </ul>
        <p className="mt-3">
          以及瀏覽器的 localStorage 用來記錄：
        </p>
        <ul className="list-disc pl-5 space-y-1.5 mt-2">
          <li>是否曾關閉「加入主畫面」橫幅（14 天內不再提醒）</li>
          <li>婚禮小幫手是否已彈跳過提示</li>
        </ul>
        <p className="mt-3">
          我們**不使用任何第三方追蹤 Cookie**。清除瀏覽器 cookie 不會影響你已建立的婚禮資料。
        </p>
      </>
    ),
  },
  {
    id: "minors",
    title: "未成年人",
    body: (
      <p>
        本服務僅供 18 歲以上使用者使用。如果你未滿 18 歲，請先取得監護人同意再使用。
        我們不會故意收集未成年人的個人資料。
      </p>
    ),
  },
  {
    id: "changes",
    title: "政策更新",
    body: (
      <p>
        如果我們未來修改本政策，會在頁面頂部更新「最後更新日期」，
        重大變更會在首頁顯著位置公告 30 天，並透過 Email 通知有帳號的使用者。
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <article>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-tint">
        <div className="absolute inset-0 bg-paper-grain opacity-70 pointer-events-none" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 pt-16 pb-12 text-center flex flex-col items-center">
          <span className="pill pill-rouge mb-5">✦ 隱私權政策 · Privacy</span>
          <h1 className="font-serif text-[2rem] sm:text-[2.6rem] leading-[1.15] tracking-tight text-ink mb-4">
            我們認真看待你的隱私
          </h1>
          <p className="text-[15.5px] text-ink-soft leading-relaxed max-w-xl">
            不賣資料、不投放廣告、不轉介個資給廠商。
            <br />
            這頁說明我們具體做了什麼。
          </p>
        </div>
      </section>

      {/* TOC */}
      <section className="mx-auto max-w-3xl px-4 sm:px-6 pt-10 relative z-10">
        <div className="card-soft p-4">
          <div className="text-[11px] uppercase tracking-[0.22em] text-ink-mute mb-2.5 px-1">
            目錄 · Contents
          </div>
          <ol className="grid sm:grid-cols-2 gap-x-4 gap-y-1 text-[13px] text-ink-soft list-decimal pl-5">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="hover:text-rouge">
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Sections */}
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-10 relative z-10">
        <div className="space-y-6">
          {SECTIONS.map((s, i) => (
            <article
              key={s.id}
              id={s.id}
              className="card-soft p-6 sm:p-7 scroll-mt-20"
            >
              <div className="flex items-baseline gap-3 mb-3">
                <span className="text-rouge text-xs tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2 className="font-serif text-xl text-ink leading-tight">
                  {s.title}
                </h2>
              </div>
              <div className="text-ink-soft leading-relaxed text-[14.5px] space-y-3">
                {s.body}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 text-center text-xs text-ink-mute">
          有疑問？{" "}
          <a
            href="mailto:privacy@example.tw"
            className="text-rouge hover:underline"
          >
            privacy@example.tw
          </a>
          <span className="mx-2">・</span>
          <Link href="/terms" className="text-rouge hover:underline">
            服務條款
          </Link>
        </div>
      </section>
    </article>
  );
}
