import Link from "next/link";

export const metadata = {
  title: "服務條款",
  description: "WeddingDoor 服務條款 — 使用本服務的權利與義務。",
};

const SECTIONS: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: "intro",
    title: "前言",
    body: (
      <>
        <p>
          歡迎使用 WeddingDoor（以下簡稱「本服務」）。本服務由獨立開發者維護，
          以**免費**形式提供台灣新人籌備婚禮所需的線上工具。
        </p>
        <p>
          當你使用本服務，即表示你已詳細閱讀並同意以下條款。
          如果不同意，請停止使用本服務。
        </p>
        <p className="text-xs text-ink-soft">
          最後更新：2026 年 5 月 26 日
        </p>
      </>
    ),
  },
  {
    id: "free-and-anonymous",
    title: "免費 ・ 匿名連結 ・ 帳號",
    body: (
      <>
        <p>本服務提供兩種使用模式，皆免費：</p>
        <ul className="list-disc pl-5 space-y-1.5 mt-2">
          <li>
            <strong className="text-ink">匿名連結模式</strong>：
            不需註冊，建立婚禮專案後憑專屬連結（edit token）進入編輯。連結即憑證，
            請妥善保管。
          </li>
          <li>
            <strong className="text-ink">帳號模式</strong>：
            以 Email + 密碼註冊，可在一處看到所有專案。也可將原本匿名的專案
            「認領」到帳號下。
          </li>
        </ul>
        <p className="mt-3">
          本服務**現階段完全免費**。未來如推出付費功能（如店家工作台），
          會明確標示，且不會把現有免費功能改為付費。
        </p>
      </>
    ),
  },
  {
    id: "your-content",
    title: "你的內容你擁有",
    body: (
      <>
        <p>
          你在本服務中建立、上傳、儲存的所有內容（賓客名單、預算、紅包紀錄、
          照片、筆記等，以下統稱「使用者內容」）的**所有權與著作權完全屬於你**。
        </p>
        <p>
          你授予本服務一個非專屬、免費、可撤回的授權，
          僅限於提供你所需的服務（儲存、顯示給你與你授權的對象）。
          我們**不會**以此內容做行銷、商業用途或轉售。
        </p>
        <p>
          你刪除專案或帳號時，相關使用者內容將立即從資料庫移除，
          雲端備份在 30 天內也會清除。
        </p>
      </>
    ),
  },
  {
    id: "prohibited",
    title: "禁止用途",
    body: (
      <>
        <p>使用本服務時，禁止：</p>
        <ul className="list-disc pl-5 space-y-1.5 mt-2">
          <li>儲存違法、侵犯他人權益、煽動仇恨、色情或暴力的內容</li>
          <li>在賓客 Email、姓名等欄位填入第三方未授權的個資</li>
          <li>嘗試入侵、繞過驗證、注入惡意程式碼、爬取資料</li>
          <li>濫用 API 或自動化工具大量呼叫（rate limit 由系統管控）</li>
          <li>以本服務名義詐騙、釣魚或誤導他人</li>
          <li>逆向工程、轉售本服務的程式碼或視覺設計</li>
        </ul>
        <p className="mt-3">
          違反上述任一項時，我們有權**立即停權或刪除帳號 / 專案**，
          無需事前通知。
        </p>
      </>
    ),
  },
  {
    id: "third-party",
    title: "第三方服務",
    body: (
      <>
        <p>本服務在運作上需用到以下第三方：</p>
        <ul className="list-disc pl-5 space-y-1.5 mt-2">
          <li>
            <strong className="text-ink">Cloudflare R2</strong>：
            照片儲存
          </li>
          <li>
            <strong className="text-ink">Unsplash</strong>：
            首頁裝飾照片（CC0 授權）
          </li>
          <li>
            <strong className="text-ink">OpenStreetMap Nominatim</strong>：
            廠商搜尋的地址自動建議
          </li>
          <li>
            <strong className="text-ink">Vercel / 雲端代管</strong>：
            網站本身
          </li>
        </ul>
        <p className="mt-3">
          這些第三方各自有其隱私權政策。我們不會主動把你的資料傳給它們，
          但你的瀏覽器在載入照片、地圖建議時會與這些服務通訊（這是 web 運作的基本機制）。
        </p>
      </>
    ),
  },
  {
    id: "no-guarantee",
    title: "免責聲明",
    body: (
      <>
        <p>
          本服務以「**現狀**」（as-is）提供，**不保證**：
        </p>
        <ul className="list-disc pl-5 space-y-1.5 mt-2">
          <li>服務 100% 不中斷（會努力但無 SLA）</li>
          <li>資料絕對不會遺失（會做備份但建議重要資料另行匯出存檔）</li>
          <li>內容（婚禮習俗、紅包行情、廠商資訊）100% 正確</li>
          <li>適用於所有家庭情境（每個家族傳統不同）</li>
        </ul>
        <p className="mt-3">
          對於使用本服務產生的任何**直接或間接損失**，
          本服務開發者**不負法律責任**。
        </p>
        <p className="mt-3 text-rouge-deep">
          重要的決定（聘金金額、宴客場地、廠商選擇等）請與雙方家庭、長輩、
          擇日師、合格婚禮顧問討論後再做決定。本服務的內容僅供參考。
        </p>
      </>
    ),
  },
  {
    id: "service-changes",
    title: "服務變更與停止",
    body: (
      <>
        <p>
          我們保留隨時調整、新增、移除功能的權利。
          停止服務時會在首頁公告**至少 30 天**，並提供匯出工具讓使用者帶走資料。
        </p>
        <p>
          如你有未完成的婚禮專案，建議定期匯出 CSV 備份。
        </p>
      </>
    ),
  },
  {
    id: "law",
    title: "準據法與管轄",
    body: (
      <p>
        本條款以中華民國（台灣）法律為準據法。
        如有爭議，雙方同意先以友好方式溝通；
        若無法達成共識，**以台灣台北地方法院為第一審管轄法院**。
      </p>
    ),
  },
  {
    id: "contact",
    title: "聯絡方式",
    body: (
      <p>
        對本條款有疑問或建議，請寄信至{" "}
        <a
          href="mailto:hello@example.tw"
          className="text-rouge hover:underline"
        >
          hello@example.tw
        </a>
        。我們會在 7 個工作天內回覆。
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <article>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-tint">
        <div className="absolute inset-0 bg-paper-grain opacity-70 pointer-events-none" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 pt-16 pb-12 text-center flex flex-col items-center">
          <span className="pill pill-rouge mb-5">✦ 服務條款 · Terms</span>
          <h1 className="font-serif text-[2rem] sm:text-[2.6rem] leading-[1.15] tracking-tight text-ink mb-4">
            短而清楚的服務條款
          </h1>
          <p className="text-[15.5px] text-ink-soft leading-relaxed max-w-xl">
            免費、你的內容你擁有、不賣資料、別拿來做違法的事。
            <br />
            詳細條文如下。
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
            href="mailto:hello@example.tw"
            className="text-rouge hover:underline"
          >
            hello@example.tw
          </a>
          <span className="mx-2">・</span>
          <Link href="/privacy" className="text-rouge hover:underline">
            隱私權政策
          </Link>
        </div>
      </section>
    </article>
  );
}
