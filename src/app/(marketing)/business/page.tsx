import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "廠商入駐" };

type Tone = "rouge" | "plum" | "gold" | "jade";

const TONE_CLS: Record<Tone, { bgSoft: string; text: string }> = {
  rouge: { bgSoft: "bg-rouge-tint", text: "text-rouge-deep" },
  plum:  { bgSoft: "bg-plum-soft",  text: "text-plum-deep"  },
  gold:  { bgSoft: "bg-gold-soft",  text: "text-gold"       },
  jade:  { bgSoft: "bg-jade-soft",  text: "text-jade"       },
};

const PERKS: { icon: string; title: string; body: string; tone: Tone }[] = [
  {
    icon: "🪪",
    title: "完整店家頁面",
    body: "店家名稱、簡介、地點、聯絡方式、營業時間，一頁完整呈現。",
    tone: "rouge",
  },
  {
    icon: "🔍",
    title: "可被搜尋",
    body: "依縣市與類別出現在「廠商目錄」搜尋結果中，正在籌備的新人都看得到。",
    tone: "plum",
  },
  {
    icon: "📷",
    title: "代表作品集",
    body: "最多 3 張代表作品照片，新人能立刻看到你的風格。",
    tone: "gold",
  },
  {
    icon: "🤝",
    title: "加入到新人預算",
    body: "新人能直接「加入到我的婚禮預算」，省去 LINE 來回介紹的時間。",
    tone: "jade",
  },
];

const APPLY_CHECKLIST: { icon: string; text: string }[] = [
  { icon: "🏪", text: "店家名稱、統編、營業地址" },
  { icon: "👤", text: "負責人姓名與聯絡電話" },
  { icon: "🏷️", text: "服務類別（婚宴會館 / 新祕 / 攝影 …）" },
  { icon: "🖼️", text: "3 - 5 張代表作品（直接附在信件中）" },
  { icon: "📝", text: "簡介 200 字以內" },
];

const STEPS: { num: string; title: string; body: string; tone: Tone }[] = [
  {
    num: "01",
    title: "準備資料",
    body: "店家基本資料、3-5 張代表作品、200 字以內的簡介。整理在一封 Email 中。",
    tone: "rouge",
  },
  {
    num: "02",
    title: "寄信申請",
    body: "把資料寄到 vendors@example.tw，主旨寫上「廠商入駐申請」+「店家名稱」。",
    tone: "plum",
  },
  {
    num: "03",
    title: "人工審核",
    body: "我們會在 3-5 個工作天內審核並回覆。通過後即會上架到廠商目錄。",
    tone: "gold",
  },
];

export default function BusinessPage() {
  return (
    <article>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-hero-tint">
        <div className="absolute inset-0 bg-paper-grain opacity-70 pointer-events-none" />
        <span className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-rouge-soft/40 blur-3xl pointer-events-none" />
        <span className="absolute -bottom-12 -left-10 w-52 h-52 rounded-full bg-plum-soft/40 blur-3xl pointer-events-none" />

        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 pt-16 pb-14 text-center flex flex-col items-center">
          <span className="pill pill-rouge mb-5">✦ 廠商專區 · Business</span>
          <h1 className="font-serif text-[2rem] sm:text-[2.6rem] leading-[1.15] tracking-tight text-ink mb-5">
            把你的服務介紹給
            <span className="hidden sm:inline">
              <br />
            </span>
            <span className="text-rouge">正在籌備婚禮的新人</span>
          </h1>
          <p className="text-[16px] sm:text-[17px] text-ink-soft leading-relaxed max-w-2xl">
            如果你是婚禮顧問、新祕、攝影師、樂團、花藝、喜餅店或會館，
            <br className="hidden sm:inline" />
            加入我們的廠商目錄，讓正在籌備婚禮的新人在搜尋時看到你。
          </p>
          <div className="mt-7 flex flex-wrap gap-3 items-center justify-center">
            <Button href="mailto:vendors@example.tw" size="lg">
              寄信申請入駐
            </Button>
            <Button href="/vendors/search" variant="outline" size="lg">
              先看廠商目錄
            </Button>
          </div>
          <p className="mt-4 text-xs text-ink-mute">
            基本入駐免費 ・ 不收 SEO 費 ・ 不收被動扣款
          </p>
        </div>
      </section>

      {/* ── 基本入駐 perks ── */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 pt-16 pb-10 text-center relative z-10">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-jade-soft text-jade text-[11px] font-medium mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-jade" />
            基本入駐 ・ 免費
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl mt-2 mb-3">
            你會得到什麼
          </h2>
          <p className="text-ink-soft text-[15px] leading-relaxed max-w-xl mx-auto">
            不必抽成、不必綁約、不必預付。寄一封信通過審核，就上架。
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PERKS.map((p) => {
            const t = TONE_CLS[p.tone];
            return (
              <div
                key={p.title}
                className="card-soft p-5 text-center hover:border-rouge transition-all duration-300 hover:-translate-y-0.5"
              >
                <div
                  className={`mx-auto w-14 h-14 rounded-2xl ${t.bgSoft} flex items-center justify-center text-[26px] leading-none mb-3`}
                  aria-hidden
                >
                  {p.icon}
                </div>
                <h3 className="font-serif text-lg mb-2 text-ink leading-tight">
                  {p.title}
                </h3>
                <p className="text-[13px] text-ink-soft leading-relaxed">
                  {p.body}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── How to join ── */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 py-16 text-center relative z-10">
        <div className="mb-10">
          <span className="text-[11px] uppercase tracking-[0.22em] text-ink-mute">
            How to join
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl mt-2 mb-3">
            申請流程 ・ 3 個步驟
          </h2>
          <p className="text-ink-soft text-[15px] leading-relaxed max-w-xl mx-auto">
            採人工審核，避免名單灌水。從寄信到上架，平均 3-5 個工作天。
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-4 text-left">
          {STEPS.map((s) => {
            const t = TONE_CLS[s.tone];
            return (
              <div key={s.num} className="relative card-soft p-6 overflow-hidden">
                <span
                  className={`absolute -top-10 -right-10 w-24 h-24 rounded-full ${t.bgSoft} opacity-50 blur-2xl pointer-events-none`}
                  aria-hidden
                />
                <div className="relative">
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className={`tabular-nums ${t.text} font-semibold text-[28px] leading-none font-serif`}
                    >
                      {s.num}
                    </span>
                    <div className={`flex-1 h-px ${t.bgSoft}`} />
                  </div>
                  <h3 className="font-serif text-lg text-ink mb-2">
                    {s.title}
                  </h3>
                  <p className="text-[13.5px] text-ink-soft leading-relaxed">
                    {s.body}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Application checklist ── */}
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-10 relative z-10">
        <div className="card-soft p-6 sm:p-8 relative overflow-hidden">
          <span
            className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-rouge-tint/50 blur-2xl pointer-events-none"
            aria-hidden
          />
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <span
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-rouge-tint text-rouge-deep text-lg flex-shrink-0"
                aria-hidden
              >
                ✉️
              </span>
              <div>
                <h2 className="font-serif text-xl text-ink leading-tight">
                  申請信件需要附上
                </h2>
                <p className="text-[11.5px] text-ink-mute mt-0.5">
                  寄到{" "}
                  <code className="bg-paper-deep px-1.5 py-0.5 rounded text-rouge-deep">
                    vendors@example.tw
                  </code>
                </p>
              </div>
            </div>

            <ul className="space-y-2.5 mb-6 mt-5">
              {APPLY_CHECKLIST.map((c, i) => (
                <li
                  key={c.text}
                  className="flex items-center gap-3 text-[14px] text-ink-soft"
                >
                  <span
                    className="flex-shrink-0 w-7 h-7 rounded-full bg-paper-deep flex items-center justify-center text-[14px]"
                    aria-hidden
                  >
                    {c.icon}
                  </span>
                  <span className="flex-1">{c.text}</span>
                  <span className="text-[10.5px] text-ink-mute tabular-nums">
                    0{i + 1}
                  </span>
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-line-soft flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-ink-soft">
                建議用<strong className="text-ink"> 公司 / 工作室的 Email </strong>申請，方便雙方核對身份。
              </p>
              <Button href="mailto:vendors@example.tw?subject=廠商入駐申請" size="md">
                寄信申請入駐
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Coming soon: 工作台 ── */}
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-10 relative z-10">
        <div className="rounded-2xl p-6 sm:p-7 bg-gradient-to-br from-plum-soft/40 via-paper-deep/30 to-rouge-tint/40 border border-line-soft text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-paper border border-line text-[10.5px] text-ink-soft mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
            建立中 ・ Coming soon
          </div>
          <h2 className="font-serif text-2xl text-ink mb-3">店家工作台</h2>
          <p className="text-[14px] text-ink-soft leading-relaxed max-w-xl mx-auto">
            我們正在打造給專業婚禮顧問的工作台，包含
            <strong className="text-ink"> 同時管理多場婚禮</strong>、
            <strong className="text-ink"> 排程儀表板</strong>、
            <strong className="text-ink"> 客戶共用編輯空間</strong>
            {" "}等功能，預計下一版本推出。想優先試用？申請入駐時備註「想試用工作台」即可。
          </p>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="mx-auto max-w-3xl px-4 sm:px-6 pt-6 pb-20 relative z-10">
        <div className="card-soft p-6 sm:p-7 text-center">
          <div className="text-rouge text-2xl mb-2" aria-hidden>
            ❀
          </div>
          <h2 className="font-serif text-xl text-ink mb-2">還有疑問？</h2>
          <p className="text-[14px] text-ink-soft leading-relaxed max-w-xl mx-auto mb-5">
            我們不抽成、不轉介個資、不對廠商收取「優先排序費」。
            想接觸的新人會直接打電話或寫信給你，我們只是介紹的橋樑。
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link
              href="/vendors/search"
              className="text-xs px-3 py-1.5 rounded-full bg-paper border border-line text-ink-soft hover:text-rouge hover:border-rouge-soft transition-colors"
            >
              先看廠商目錄
            </Link>
            <Link
              href="mailto:vendors@example.tw"
              className="text-xs px-3 py-1.5 rounded-full bg-rouge text-paper hover:bg-rouge-deep transition-colors"
            >
              寄信申請入駐 →
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
}
