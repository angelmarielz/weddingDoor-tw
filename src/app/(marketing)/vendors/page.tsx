import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = { title: "廠商目錄" };

type Tone = "rouge" | "plum" | "gold" | "jade";

const TONE_CLS: Record<Tone, { bgSoft: string; text: string }> = {
  rouge: { bgSoft: "bg-rouge-tint",  text: "text-rouge-deep" },
  plum:  { bgSoft: "bg-plum-soft",   text: "text-plum-deep"  },
  gold:  { bgSoft: "bg-gold-soft",   text: "text-gold"       },
  jade:  { bgSoft: "bg-jade-soft",   text: "text-jade"       },
};

const CATEGORIES: { icon: string; title: string; sub: string; tone: Tone }[] = [
  { icon: "🏛", title: "婚宴會館",       sub: "飯店 / 餐廳 / 莊園",  tone: "rouge" },
  { icon: "📷", title: "婚紗攝影",       sub: "包套 / 自助",         tone: "plum"  },
  { icon: "🎥", title: "婚禮錄影",       sub: "MV / Same Day Edit",  tone: "gold"  },
  { icon: "🎙",  title: "主持人",         sub: "司儀 / 暖場",         tone: "jade"  },
  { icon: "🎵", title: "樂團 / DJ",      sub: "現場 / 電子",         tone: "rouge" },
  { icon: "💐", title: "花藝佈置",       sub: "場地花 / 進場走道",   tone: "plum"  },
  { icon: "🥮", title: "喜餅 / 伴手禮",  sub: "中式 / 西式 / 客製",  tone: "gold"  },
  { icon: "💍", title: "婚戒 / 珠寶",    sub: "對戒 / 鑽戒",         tone: "jade"  },
  { icon: "👗", title: "禮服 / 西服",    sub: "新郎西裝 / 媽媽裝",   tone: "rouge" },
  { icon: "💄", title: "新祕",            sub: "新娘秘書 / 造型",     tone: "plum"  },
  { icon: "✨", title: "婚禮顧問",       sub: "統籌 / 當日總召",     tone: "gold"  },
  { icon: "🚗", title: "禮車",            sub: "禮車 / 車隊",         tone: "jade"  },
  { icon: "✈️", title: "蜜月旅行社",     sub: "客製行程",            tone: "rouge" },
  { icon: "💌", title: "喜帖 / 卡片",    sub: "印刷 / 客製設計",     tone: "plum"  },
];

const FEATURES: { icon: string; title: string; body: string }[] = [
  {
    icon: "🎯",
    title: "依縣市與類別篩選",
    body: "北從基隆、南至屏東，1,000 多家廠商按縣市與類別分類，5 秒鎖定範圍。",
  },
  {
    icon: "📝",
    title: "加入到籌備空間",
    body: "看到有興趣的廠商「一鍵加入到我的婚禮專案」，自動建立預算項目與專屬筆記頁。",
  },
  {
    icon: "🤝",
    title: "完全免費 ・ 不抽成",
    body: "我們不代收訂金、不抽佣、不轉介個資。想接觸廠商請直接打電話或寫信給對方。",
  },
];

export default function VendorsPage() {
  return (
    <article>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-hero-tint">
        <div className="absolute inset-0 bg-paper-grain opacity-70 pointer-events-none" />
        <span className="absolute -top-12 -right-10 w-44 h-44 rounded-full bg-rouge-soft/40 blur-3xl pointer-events-none" />
        <span className="absolute -bottom-12 -left-10 w-52 h-52 rounded-full bg-plum-soft/40 blur-3xl pointer-events-none" />

        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 pt-16 pb-14 text-center flex flex-col items-center">
          <span className="pill pill-rouge mb-5">✦ 廠商目錄 · Vendor Directory</span>
          <h1 className="font-serif text-[2rem] sm:text-[2.6rem] leading-[1.15] tracking-tight text-ink mb-5">
            婚宴會館、新祕、攝影、樂團、花藝、喜餅
            <span className="hidden sm:inline">
              <br />
            </span>
            <span className="text-rouge"> 依縣市搜尋</span>
          </h1>
          <p className="text-[16px] sm:text-[17px] text-ink-soft leading-relaxed max-w-2xl">
            北部到南部、西式到中式，我們蒐集了 <span className="font-semibold text-ink">1,000+</span>{" "}
            家台灣婚禮相關廠商的資料。
            <br className="hidden sm:inline" />
            依縣市、類別、價位篩選，看到有興趣的就加入籌備清單，連同預算一起追蹤。
          </p>
          <div className="mt-7 flex flex-wrap gap-3 items-center justify-center">
            <Button href="/vendors/search" size="lg">
              開始瀏覽廠商
            </Button>
            <Button href="/project/create" variant="outline" size="lg">
              建立婚禮空間
            </Button>
          </div>
          <p className="mt-4 text-xs text-ink-mute">免註冊，30 秒完成</p>
        </div>
      </section>

      {/* ── Categories grid ── */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 pt-16 pb-8 text-center">
        <div className="mb-10">
          <span className="text-[11px] uppercase tracking-[0.22em] text-ink-mute">
            Categories
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl mt-2 mb-3">
            分類涵蓋 14 種婚禮相關廠商
          </h2>
          <p className="text-ink-soft text-[15px] leading-relaxed max-w-xl mx-auto">
            從場地到造型，從拍攝到伴手禮，每一個籌備環節都收錄。
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {CATEGORIES.map((c) => {
            const t = TONE_CLS[c.tone];
            return (
              <div
                key={c.title}
                className="card-soft p-4 hover:border-rouge transition-all duration-300 hover:-translate-y-0.5 group"
              >
                <div
                  className={`mx-auto w-12 h-12 rounded-2xl ${t.bgSoft} flex items-center justify-center text-[22px] leading-none mb-2.5 group-hover:scale-110 transition-transform`}
                  aria-hidden
                >
                  {c.icon}
                </div>
                <div className="font-medium text-ink leading-tight">{c.title}</div>
                <div className="text-[11.5px] text-ink-soft mt-1 leading-snug">
                  {c.sub}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── 3 features ── */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 py-16 text-center">
        <div className="mb-10">
          <span className="text-[11px] uppercase tracking-[0.22em] text-ink-mute">
            How it works
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl mt-2 mb-3">
            為什麼用 WeddingDoor 找廠商
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className="card-soft p-6 text-center relative overflow-hidden"
            >
              <span className="absolute top-3 right-4 text-[10px] tabular-nums text-ink-mute tracking-widest">
                0{i + 1}
              </span>
              <div className="text-3xl mb-3" aria-hidden>
                {f.icon}
              </div>
              <h3 className="font-serif text-lg mb-2 text-ink">{f.title}</h3>
              <p className="text-[13.5px] text-ink-soft leading-relaxed">
                {f.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Data source / disclaimer ── */}
      <section className="mx-auto max-w-3xl px-4 sm:px-6 pb-10 text-center">
        <div className="card-soft p-7">
          <div className="text-rouge text-2xl mb-2" aria-hidden>❀</div>
          <h3 className="font-serif text-xl mb-3">資料來源</h3>
          <p className="text-[14px] text-ink-soft leading-relaxed max-w-xl mx-auto">
            所有廠商資料都是<strong className="text-ink">公開資訊</strong>或<strong className="text-ink">廠商自願加入</strong>。
            我們不會代收訂金、不會幫廠商收費抽成、也不會把你的個資轉介給廠商。
            想要接觸某家廠商，直接打電話或寫信給對方即可。
          </p>
          <p className="mt-3 text-xs text-ink-mute">
            是廠商想加入？{" "}
            <Link href="/business" className="text-rouge hover:underline">
              查看廠商入駐方案 →
            </Link>
          </p>
        </div>
      </section>

      {/* ── Bottom CTA ── */}
      <section className="mx-auto max-w-3xl px-4 sm:px-6 pb-20">
        <div className="rounded-2xl p-8 bg-gradient-to-br from-rouge-tint/50 via-paper-deep/30 to-plum-soft/40 border border-line-soft text-center">
          <h2 className="font-serif text-2xl mb-3">準備好開始找廠商了嗎？</h2>
          <p className="text-sm text-ink-soft mb-5 max-w-md mx-auto">
            建議先建立婚禮專案，這樣篩到的廠商可以直接加進你的預算與筆記。
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button href="/vendors/search" size="lg">
              直接瀏覽廠商
            </Button>
            <Button href="/project/create" variant="outline" size="lg">
              先建立婚禮專案
            </Button>
          </div>
          <p className="mt-3 text-xs text-ink-mute">免註冊，30 秒完成</p>
        </div>
      </section>
    </article>
  );
}
