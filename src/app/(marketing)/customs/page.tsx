import Link from "next/link";
import {
  TONE_BG_SOFT,
  TONE_TEXT,
  type MarketingTone,
} from "@/lib/marketing-tones";

export const metadata = { title: "台灣婚禮習俗速查" };

type Stage = "婚前" | "訂婚" | "結婚當天" | "婚後" | "通用";
type Tone = MarketingTone;

const STAGE_TONE: Record<Stage, Tone> = {
  "婚前": "plum",
  "訂婚": "rouge",
  "結婚當天": "gold",
  "婚後": "jade",
  "通用": "plum",
};

/** Customs-page-specific extensions on top of the shared marketing tones */
const TONE_EXTRA: Record<
  Tone,
  { chip: string; tipBg: string; tipBorder: string }
> = {
  rouge: {
    chip: "bg-rouge-tint text-rouge-deep",
    tipBg: "bg-rouge-tint/40",
    tipBorder: "border-rouge",
  },
  plum: {
    chip: "bg-plum-soft text-plum-deep",
    tipBg: "bg-plum-soft/30",
    tipBorder: "border-plum",
  },
  gold: {
    chip: "bg-gold-soft text-gold",
    tipBg: "bg-gold-soft/40",
    tipBorder: "border-gold",
  },
  jade: {
    chip: "bg-jade-soft text-jade",
    tipBg: "bg-jade-soft/40",
    tipBorder: "border-jade",
  },
};

type Section = {
  slug: string;
  title: string;
  stage: Stage;
  icon: string;
  body: string;
  tip?: string;
};

const SECTIONS: Section[] = [
  {
    slug: "propose",
    title: "提親",
    stage: "婚前",
    icon: "🪷",
    body:
      "由男方主動或經媒人居中聯繫，男方家長攜帶簡單伴手禮（如水果、酒）拜訪女方家，提出聯姻意願。雙方若有共識，便進入「議婚」階段，討論訂婚與結婚的細節（日期、聘金、宴客規模、嫁妝項目）。",
    tip: "第一次見面不必拖太長，1.5-2 小時為佳。安排在中性場所（餐廳）比直接到家更輕鬆。",
  },
  {
    slug: "engagement",
    title: "文定（訂婚）",
    stage: "訂婚",
    icon: "💍",
    body:
      "通常在男方家或女方家舉行。男方準備聘金、六禮或十二禮、戒指；女方準備茶水、訂婚宴。當日重點儀式包含：壓茶甌、戴戒指（兩人同時戴，避免被對方「壓住」一輩子）、頭尾禮、回禮、訂婚宴。閩南、客家、外省家庭儀式細節略有差異。",
    tip: "戴戒指時兩人必須**同時**伸出手，傳統說法是誰先讓對方戴上，誰就會被壓住一輩子。",
  },
  {
    slug: "six-rites",
    title: "六禮 / 十二禮",
    stage: "訂婚",
    icon: "🎁",
    body:
      "傳統聘禮的「禮品組」。六禮較簡，十二禮較盛，項目隨地區不同：聘金、大餅（喜餅）、米香、糖果、四色糖、檳榔、香炮、龍眼乾、桂圓、蓮蕉、芋頭、米篩等。現代多以「現金代替部分項目」或請喜餅店一次包辦。",
    tip: "現代簡化做法：把繁瑣品項折現給女方，或直接請喜餅店「一次配齊」。",
  },
  {
    slug: "betrothal-money",
    title: "聘金與壓箱錢",
    stage: "訂婚",
    icon: "💰",
    body:
      "聘金分「大聘」（議定總金額，多半事後退回，象徵雙方面子）與「小聘」（女方家實收，作為宴客費用補貼）。壓箱錢由女方父母在新娘嫁妝中放入紅包，象徵祝福。各地金額差異大，皆以雙方家庭協商為主。",
    tip: "常見大聘 12 / 36 / 66 / 99 萬，多半事後退回。小聘 12,000 / 36,000 / 60,000 由女方實收。",
  },
  {
    slug: "wedding-day",
    title: "迎娶（結婚當天）",
    stage: "結婚當天",
    icon: "🚗",
    body:
      "結婚當天的核心。男方車隊抵達女方家，闖關、敲門、拜別父母、上禮車、潑水（象徵嫁出去的女兒潑出去的水）、丟扇子（拋掉壞脾氣）、過火盆、入男方家、拜祖先、敬茶長輩、合照。每段儀式都有對應的吉時，建議和擇日師討論。",
    tip: "新娘上禮車後**不可回頭**看娘家，傳統認為會「將娘家好運帶走」。",
  },
  {
    slug: "banquet",
    title: "宴客（喜宴）",
    stage: "結婚當天",
    icon: "🍽",
    body:
      "依規模通常 10 - 50 桌。圓桌十人為主流，主桌設於最前。流程含：一進（證婚）、切蛋糕香檳塔、開動上菜、二進（換禮服）、敬酒、送客。台灣常見十二道菜，含佛跳牆、龍鳳呈祥、清蒸石斑、米糕等。",
    tip: "敬酒順序：先主桌 → 男方桌 → 女方桌。每桌約停留 1-2 分鐘，30 桌建議分兩輪。",
  },
  {
    slug: "return-visit",
    title: "歸寧（回門）",
    stage: "婚後",
    icon: "🍵",
    body:
      "傳統上於婚後第三天，新人回女方家拜訪。現代多在婚禮後一週內擇日舉行，部分家庭直接以「歸寧宴」的形式宴請女方親友，類似第二場婚宴。",
    tip: "現代簡化：訂結合一場時直接喜帖寫「結婚 + 歸寧」，省去再辦一場的成本與精力。",
  },
  {
    slug: "red-envelope",
    title: "紅包慣例",
    stage: "通用",
    icon: "🧧",
    body:
      "出席婚禮的賓客需包紅包，金額以 6, 8, 9 開頭為吉，避開 4。實際金額依交情、輩分、地區而異，包紅包者亦不要單獨包不吉利的數字（避諱）。",
    tip: "常見金額：朋友 1,600 / 2,200 / 3,600；親戚 6,000 / 12,000 起跳。避開含 4 的數字。",
  },
  {
    slug: "taboos",
    title: "禁忌與小提醒",
    stage: "通用",
    icon: "⚠️",
    body:
      "結婚當天孕婦與正在守喪者避免進入新房；喜餅不要送給家中有孕婦、新生兒、或正在守喪的家庭；禮車四個輪子上要綁紅綵或紅布條；新房一週內不能空著或被晾在外；新郎進新娘家時要避免踩到門檻。各地說法略有差異，以雙方家庭長輩說的為準。",
    tip: "禁忌只是「傳統說法」，現代家庭多半放寬。重點是雙方長輩的接受度。",
  },
];

const STAGES: { key: Stage; label: string; sub: string; icon: string }[] = [
  { key: "婚前",     label: "婚前",     sub: "提親 / 議婚", icon: "🪷" },
  { key: "訂婚",     label: "訂婚",     sub: "文定 / 聘禮",   icon: "💍" },
  { key: "結婚當天", label: "結婚",     sub: "迎娶 / 宴客",   icon: "🚗" },
  { key: "婚後",     label: "婚後",     sub: "歸寧 / 回門",   icon: "🍵" },
];

export default function CustomsPage() {
  return (
    <article>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-hero-tint">
        <div className="absolute inset-0 bg-paper-grain opacity-70 pointer-events-none" />
        <span className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-rouge-soft/40 blur-3xl pointer-events-none" />
        <span className="absolute -bottom-12 -left-10 w-52 h-52 rounded-full bg-plum-soft/40 blur-3xl pointer-events-none" />

        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 pt-16 pb-12 text-center flex flex-col items-center">
          <span className="pill pill-rouge mb-5">✦ 習俗速查 · Customs</span>
          <h1 className="font-serif text-[2rem] sm:text-[2.6rem] leading-[1.15] tracking-tight text-ink mb-4">
            台灣婚禮習俗速查
          </h1>
          <p className="text-[16px] text-ink-soft leading-relaxed max-w-2xl">
            從提親到歸寧，本省、外省、客家家庭籌備婚禮時普遍會接觸到的步驟與禮俗。
            <br className="hidden sm:inline" />
            實際細節以雙方家庭、長輩、擇日師的協議為準，沒有絕對的對錯。
          </p>

          {/* Stage timeline */}
          <div className="mt-10 w-full max-w-3xl">
            <div className="grid grid-cols-4 gap-2 sm:gap-4">
              {STAGES.map((s, i) => (
                <div key={s.key} className="relative">
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white shadow-[var(--shadow-soft)] border border-line text-2xl sm:text-3xl mb-2">
                      {s.icon}
                    </div>
                    <div className="font-serif text-[15px] sm:text-base text-ink leading-tight">
                      {s.label}
                    </div>
                    <div className="text-[10.5px] text-ink-soft mt-0.5 leading-tight">
                      {s.sub}
                    </div>
                  </div>
                  {i < STAGES.length - 1 && (
                    <div
                      className="hidden sm:block absolute top-7 left-[calc(50%+1.75rem)] right-[calc(-50%+1.75rem)] h-px bg-line-soft"
                      aria-hidden
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Quick TOC ── */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 pt-10">
        <div className="card-soft p-4">
          <div className="text-[11px] uppercase tracking-[0.22em] text-ink-mute mb-2.5 px-1">
            目錄 · Contents
          </div>
          <div className="flex flex-wrap gap-2">
            {SECTIONS.map((s, i) => {
              const tone = STAGE_TONE[s.stage];
              const ext = TONE_EXTRA[tone];
              return (
                <a
                  key={s.slug}
                  href={`#${s.slug}`}
                  className={`text-[12.5px] px-2.5 py-1 rounded-full ${ext.chip} hover:opacity-80 transition-opacity flex items-center gap-1.5`}
                >
                  <span className="text-ink-mute tabular-nums text-[10.5px]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{s.icon}</span>
                  <span>{s.title}</span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Section cards ── */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-12">
        <div className="space-y-6">
          {SECTIONS.map((s, i) => {
            const tone = STAGE_TONE[s.stage];
            const bg = TONE_BG_SOFT[tone];
            const text = TONE_TEXT[tone];
            const ext = TONE_EXTRA[tone];
            return (
              <article
                key={s.slug}
                id={s.slug}
                className="card-soft p-6 sm:p-7 relative overflow-hidden scroll-mt-20"
              >
                <span
                  className={`absolute -top-12 -right-12 w-32 h-32 rounded-full ${bg} opacity-50 blur-2xl pointer-events-none`}
                  aria-hidden
                />
                <div className="relative">
                  <div className="flex items-start gap-4 mb-4">
                    <span
                      className={`flex-shrink-0 w-14 h-14 rounded-2xl ${bg} flex items-center justify-center text-[28px] leading-none`}
                      aria-hidden
                    >
                      {s.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] text-ink-mute tabular-nums">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`text-[11px] px-1.5 py-0.5 rounded-full ${ext.chip}`}
                        >
                          {s.stage}
                        </span>
                      </div>
                      <h2 className="font-serif text-2xl sm:text-[1.7rem] text-ink leading-tight">
                        {s.title}
                      </h2>
                    </div>
                  </div>

                  <p className="text-ink-soft leading-relaxed text-[15px]">
                    {s.body}
                  </p>

                  {s.tip && (
                    <div
                      className={`mt-4 rounded-lg ${ext.tipBg} ${ext.tipBorder} border-l-[3px] px-3.5 py-2.5`}
                    >
                      <div
                        className={`text-[10.5px] uppercase tracking-[0.22em] ${text} mb-0.5 font-medium`}
                      >
                        💡 小提醒
                      </div>
                      <p
                        className="text-[13.5px] text-ink-soft leading-relaxed"
                        dangerouslySetInnerHTML={{
                          __html: s.tip.replace(
                            /\*\*(.+?)\*\*/g,
                            '<strong class="text-ink font-medium">$1</strong>',
                          ),
                        }}
                      />
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* ── Footer note ── */}
        <div className="mt-14 p-6 rounded-2xl bg-gradient-to-br from-rouge-tint/40 via-paper-deep/30 to-plum-soft/30 border border-line-soft text-center">
          <div className="text-rouge text-2xl mb-2" aria-hidden>
            ❀
          </div>
          <p className="text-sm text-ink-soft leading-relaxed max-w-xl mx-auto">
            以上內容由 WeddingDoor 編輯團隊整理，不構成法律或宗教建議。
            <br />
            若有特殊家庭傳統或宗教信仰，建議直接諮詢家族長輩或專業禮俗顧問。
          </p>
          <div className="mt-4 flex flex-wrap gap-2 justify-center">
            <Link
              href="/project/create"
              className="text-xs px-3 py-1.5 rounded-full bg-rouge text-paper hover:bg-rouge-deep transition-colors"
            >
              開始籌備我的婚禮 →
            </Link>
            <Link
              href="/tools"
              className="text-xs px-3 py-1.5 rounded-full bg-paper border border-line text-ink-soft hover:text-rouge hover:border-rouge-soft transition-colors inline-flex items-center gap-1.5"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
                <path d="M6.5 1.5L3 5l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              看所有工具
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
}
