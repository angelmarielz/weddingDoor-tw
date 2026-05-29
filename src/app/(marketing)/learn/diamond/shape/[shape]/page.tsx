import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { DIAMOND_SHAPES, SETTING_TYPES } from "@/lib/diamond";
import { PhotoHero } from "@/components/photo-hero";

interface PageProps {
  params: Promise<{ shape: string }>;
}

export const dynamicParams = false;
export const revalidate = false;

export function generateStaticParams() {
  return DIAMOND_SHAPES.map((s) => ({ shape: s.key }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { shape } = await params;
  const s = DIAMOND_SHAPES.find((x) => x.key === shape);
  if (!s) return { title: "鑽石形狀" };
  return {
    title: `${s.name} · 鑽石形狀完整指南`,
    description: s.personality,
    openGraph: { title: s.name, description: s.personality },
  };
}

/* ─── Editorial extension content (per-shape) ─── */

const SHAPE_DEEP_DIVE: Record<
  string,
  {
    history: string;
    careNotes: string;
    famousNote?: string;
    proTips: string[];
  }
> = {
  round: {
    history:
      "Marcel Tolkowsky 在 1919 年的數學論文中計算出「理想車工」(Ideal Cut) — 58 個切面、精確的角度比例，能讓鑽石折射出最大光芒。這套標準至今仍是圓鑽切割的工業基準。",
    careNotes: "圓鑽不易卡灰，但定期送回原廠超音波清洗能維持最佳閃度。",
    famousNote:
      "1947 年 De Beers「鑽石恆久遠」廣告主打圓鑽，定型了現代訂婚戒的視覺。",
    proTips: [
      "「Triple Excellent (3Ex)」是車工、對稱、拋光全 Ex 的標準",
      "1.00 克拉是溢價分界線，0.95 克拉性價比最高",
      "六爪鑲是 Tiffany 發明，四爪是 Cartier 偏好 — 各有美感",
    ],
  },
  oval: {
    history:
      "1957 年 Lazare Kaplan 發明現代橢圓切割。近年因 Hailey Bieber、Blake Lively 等的訂婚戒回到主流。",
    careNotes: "東西向擺放看起來更大；橢圓的「bowtie effect」（中央暗區）越淡越好。",
    famousNote: "Blake Lively 收到的 12 克拉橢圓粉鑽估值 250 萬美元。",
    proTips: [
      "選 1.30-1.70 的「長寬比」最美",
      "看起來比實際克拉大 10-15%",
      "bowtie 效應太強的避免",
    ],
  },
  princess: {
    history:
      "1960 年代由 Basil Watermeyer 發明，最初稱為「Quadrillion」。後重命名為 Princess Cut，是 90 年代-2000 年代最流行的訂婚戒形狀之一。",
    careNotes: "四個尖角脆弱，需要 V 形爪保護，避免碰撞。",
    proTips: [
      "選擇 V 形爪鑲，保護四個角",
      "長寬比要接近 1:1 才看起來方正",
      "閃度僅次於圓鑽",
    ],
  },
  cushion: {
    history:
      "起源於 1830 年代的「Old Mine Cut」。1980-1990 年代被現代化重新切割，成為 Tiffany Legacy 系列招牌。近年 vintage 風潮帶回主流。",
    careNotes: "圓潤輪廓不易卡爪子，是日常配戴的好選擇。",
    famousNote: "Kim Kardashian 的 15 克拉枕型訂婚戒是 2010s 代表作品。",
    proTips: [
      "Halo 鑲嵌讓主鑽看起來大 30-50%",
      "「Modified Brilliant」比「Crushed Ice」更閃",
      "復古風新人首選",
    ],
  },
  pear: {
    history:
      "15 世紀由比利時 Lodewyk van Bercken 發明，是現存最古老的鑽石形狀之一。當代由 Cartier、Harry Winston 等發揚光大。",
    careNotes: "尖端最脆弱，必須用 5 爪鑲（含尖端保護爪）。",
    famousNote: "Elizabeth Taylor 的 69 克拉「Taylor-Burton Diamond」是史上最有名的梨形鑽。",
    proTips: [
      "尖端朝向手指可拉長視覺",
      "1.40-1.70 的長寬比最美",
      "需要找對戒型，不是每種風格都搭",
    ],
  },
  marquise: {
    history:
      "1740 年由法王路易十五為情人 Madame de Pompadour 訂製，要求做出「她笑容形狀」的鑽石。又稱「Navette」。",
    careNotes: "兩端尖角最脆弱，必須用雙端 V 形爪保護。",
    proTips: [
      "同克拉數視覺最大化",
      "長寬比 1.75-2.25 最美",
      "適合短手指 — 拉長視覺",
    ],
  },
  emerald: {
    history:
      "起源於 1500s 的祖母綠寶石切割。1920s Art Deco 時期被首次應用到鑽石上，強調「Hall of Mirrors」階梯式光學效果。",
    careNotes: "切割少、面積大 — 內含物顯眼，淨度建議至少 VS1。",
    famousNote: "Beyoncé、Grace Kelly、Jennifer Lopez 的訂婚戒都是祖母綠切割。",
    proTips: [
      "淨度要求最高 — VS1 起步",
      "顏色 H 以上才不會看起來黃",
      "適合細長手指、Art Deco 風格",
    ],
  },
  radiant: {
    history:
      "1977 年由 Henry Grossbard 發明，結合祖母綠的形狀和公主方的閃度。Modified Brilliant Cut 的代表作。",
    careNotes: "比祖母綠閃度高很多，淨度要求不用那麼嚴格。",
    proTips: [
      "祖母綠形 + 公主方的閃度",
      "VS2 就夠用",
      "近年 underrated 的選擇",
    ],
  },
};

export default async function DiamondShapePage({ params }: PageProps) {
  const { shape } = await params;
  const s = DIAMOND_SHAPES.find((x) => x.key === shape);
  if (!s) notFound();

  const deep = SHAPE_DEEP_DIVE[s.key];
  const setting = SETTING_TYPES.find((set) =>
    s.pairedSetting.includes(set.name.split(" ")[0]),
  );

  return (
    <main className="max-w-3xl mx-auto px-5 py-12 sm:py-16">
      {/* Breadcrumb */}
      <nav className="text-[11.5px] text-ink-soft mb-6">
        <Link href="/learn/diamond" className="hover:text-rouge">
          💎 鑽石入門
        </Link>
        <span className="mx-2">·</span>
        <span>形狀</span>
        <span className="mx-2">·</span>
        <span>{s.name.split(" ")[0]}</span>
      </nav>

      {/* Hero */}
      <header className="text-center mb-10">
        <p className="text-rouge text-[10.5px] uppercase tracking-[0.22em] mb-3">
          ✦ Shape Guide
        </p>
        <h1 className="font-serif text-[2.4rem] sm:text-[3rem] leading-tight tracking-tight text-ink mb-4">
          {s.name}
        </h1>
        <p className="text-ink-soft text-[14.5px] leading-[1.85] max-w-xl mx-auto">
          {s.personality}
        </p>

        {/* Real photo (Unsplash) if available */}
        {s.photo && (
          <PhotoHero
            credit={s.photo}
            alt={`${s.name}鑽石形狀參考`}
            aspectRatio="3 / 2"
            className="mt-7 max-w-xl mx-auto"
          />
        )}

        {/* Big shape */}
        <div className="my-8 flex items-center justify-center">
          <svg viewBox="0 0 100 100" width="160" height="160" aria-hidden>
            <defs>
              <linearGradient id="hero-diamond-fill" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fbeef3" />
                <stop offset="50%" stopColor="#f2c7d2" />
                <stop offset="100%" stopColor="#e6d3eb" />
              </linearGradient>
            </defs>
            <path
              d={s.svgPath}
              fill="url(#hero-diamond-fill)"
              stroke="#c44569"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Stats */}
        <div className="inline-flex gap-6 text-center bg-paper border border-line-soft rounded-2xl px-6 py-3">
          <Stat label="閃度" value={"✦".repeat(s.brilliance) + "·".repeat(5 - s.brilliance)} />
          <Stat label="市占率" value={`${s.popularityPct}%`} />
        </div>
      </header>

      {/* History */}
      {deep?.history && (
        <section className="mb-8">
          <h2 className="font-serif text-xl text-ink mb-3">
            <span className="text-[10.5px] uppercase tracking-[0.22em] text-rouge font-medium block mb-2">
              Legacy
            </span>
            歷史
          </h2>
          <p className="text-[14px] text-ink-soft leading-[1.9]">{deep.history}</p>
        </section>
      )}

      {/* Flatters */}
      <section className="mb-8 grid sm:grid-cols-2 gap-3">
        <div className="card-soft p-5">
          <div className="text-[10.5px] uppercase tracking-[0.22em] text-ink-mute mb-2">
            👋 適合手型
          </div>
          <p className="text-[13.5px] text-ink leading-relaxed">{s.flatters}</p>
        </div>
        <div className="card-soft p-5">
          <div className="text-[10.5px] uppercase tracking-[0.22em] text-ink-mute mb-2">
            💍 搭配鑲嵌
          </div>
          <p className="text-[13.5px] text-ink leading-relaxed">{s.pairedSetting}</p>
          {setting && (
            <p className="text-[11.5px] text-ink-soft italic mt-2">
              {setting.description}
            </p>
          )}
        </div>
      </section>

      {/* Pro tips */}
      {deep?.proTips && (
        <section className="mb-8">
          <h2 className="font-serif text-xl text-ink mb-3">挑選秘訣</h2>
          <ul className="space-y-2">
            {deep.proTips.map((tip, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-[14px] text-ink leading-relaxed"
              >
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-rouge-tint border border-rouge/30 flex items-center justify-center text-[11px] font-serif tabular-nums text-rouge-deep mt-0.5">
                  {i + 1}
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Famous mention */}
      {deep?.famousNote && (
        <section className="mb-8 card-soft p-5 bg-gradient-to-br from-gold-soft/30 to-rouge-tint/20">
          <div className="text-[10.5px] uppercase tracking-[0.22em] text-gold font-medium mb-2">
            ✦ Famous
          </div>
          <p className="text-[13.5px] text-ink italic leading-relaxed">
            {deep.famousNote}
          </p>
        </section>
      )}

      {/* Care notes */}
      {deep?.careNotes && (
        <section className="mb-10 card-soft p-5">
          <h3 className="font-medium text-sm mb-2 text-ink">日常保養</h3>
          <p className="text-[13px] text-ink-soft leading-relaxed">
            {deep.careNotes}
          </p>
        </section>
      )}

      {/* Other shapes */}
      <section className="mb-10">
        <h3 className="font-serif text-lg text-ink mb-3">其他形狀</h3>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {DIAMOND_SHAPES.filter((x) => x.key !== s.key).map((other) => (
            <Link
              key={other.key}
              href={`/learn/diamond/shape/${other.key}`}
              className="text-center card-soft p-2 hover:border-rouge/40 transition-colors"
            >
              <svg viewBox="0 0 100 100" width="32" height="32" className="mx-auto" aria-hidden>
                <path d={other.svgPath} fill="#fbeef3" stroke="#c44569" strokeWidth="1.5" />
              </svg>
              <div className="text-[10px] text-ink-soft mt-1 leading-tight">
                {other.name.split(" ")[0]}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <div className="text-center pt-8 border-t border-line-soft">
        <p className="text-[12.5px] text-ink-soft mb-3">繼續了解</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link
            href="/learn/diamond"
            className="text-[13px] px-4 py-2 rounded-full bg-rouge text-white hover:bg-rouge-deep"
          >
            ← 回鑽石入門
          </Link>
          <Link
            href="/jewelry-style"
            className="text-[13px] px-4 py-2 rounded-full bg-paper border border-line text-ink-soft hover:border-rouge hover:text-rouge"
          >
            ✨ 測婚戒風格
          </Link>
        </div>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[9.5px] uppercase tracking-[0.18em] text-ink-mute mb-1">
        {label}
      </div>
      <div className="font-serif text-base text-rouge-deep">{value}</div>
    </div>
  );
}
