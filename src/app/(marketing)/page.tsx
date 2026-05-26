import Link from "next/link";
import { Button } from "@/components/ui/button";
import { t } from "@/messages/zh-TW";

export default function HomePage() {
  return (
    <>
      {/* ============================ Hero ============================ */}
      <section className="relative overflow-hidden bg-hero-tint">
        <div className="absolute inset-0 bg-paper-grain opacity-70 pointer-events-none" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-20 sm:py-28 grid lg:grid-cols-[1.05fr,0.95fr] gap-14 items-center">
          <div>
            <span className="pill pill-rouge mb-5">
              ✦ {t.brand.tagline}
            </span>
            <h1 className="font-serif text-[2.4rem] sm:text-[3.2rem] leading-[1.1] tracking-tight text-ink mb-6">
              {t.hero.title}
            </h1>
            <p className="text-[17px] text-ink-soft leading-relaxed mb-9 max-w-xl">
              {t.hero.subtitle}
            </p>

            <ul className="space-y-2.5 mb-10 text-[15px] text-ink-soft">
              {[t.hero.bulletA, t.hero.bulletB, t.hero.bulletC].map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <span className="text-rouge mt-1 text-sm">●</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3 items-center">
              <Button href="/project/create" size="lg">
                {t.cta.start}
              </Button>
              <Button href="/tools" variant="outline" size="lg">
                {t.cta.demo}
              </Button>
            </div>
            <p className="mt-4 text-xs text-ink-mute">{t.cta.startSub}</p>
          </div>

          <DashboardPreview />
        </div>
      </section>

      {/* ============================ Why ============================ */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-20 sm:py-24">
        <div className="text-center mb-14">
          <span className="pill pill-plum mb-4">為什麼選擇我們</span>
          <h2 className="font-serif text-3xl sm:text-[2.4rem] mt-3 mb-4">
            {t.features.sectionTitle}
          </h2>
          <p className="text-ink-soft max-w-2xl mx-auto leading-relaxed">
            {t.features.sectionSubtitle}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {t.features.cards.map((c, i) => (
            <div key={c.title} className="card-soft p-7">
              <div className="mb-4">
                <span
                  className={`inline-flex items-center justify-center w-11 h-11 rounded-full text-lg ${
                    i === 0 ? "bg-rouge-soft text-rouge-deep" :
                    i === 1 ? "bg-plum-soft text-plum-deep" :
                    "bg-gold-soft text-gold"
                  }`}
                  aria-hidden="true"
                >
                  {i === 0 ? "❤" : i === 1 ? "囍" : "✦"}
                </span>
              </div>
              <h3 className="text-lg font-semibold mb-2 text-ink">{c.title}</h3>
              <p className="text-ink-soft leading-relaxed">{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="divider-soft max-w-3xl mx-auto" />

      {/* ============================ Tools grid ============================ */}
      <section className="relative py-20 sm:py-24">
        <div className="absolute inset-0 bg-paper-cool/70 pointer-events-none" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center mb-14">
            <span className="pill pill-rouge mb-4">籌備工具</span>
            <h2 className="font-serif text-3xl sm:text-[2.4rem] mt-3 mb-4">
              {t.toolsGrid.title}
            </h2>
            <p className="text-ink-soft max-w-2xl mx-auto leading-relaxed">
              {t.toolsGrid.subtitle}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {t.toolsGrid.items.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="card-soft p-6 group hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-[17px] group-hover:text-rouge transition-colors">
                    {item.title}
                  </h3>
                  <span className="text-rouge opacity-0 group-hover:opacity-100 transition-opacity">
                    →
                  </span>
                </div>
                <p className="text-ink-soft text-[14px] leading-relaxed">
                  {item.body}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ Trust ============================ */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-20 sm:py-24">
        <div className="text-center mb-14">
          <span className="pill pill-gold mb-4">承諾</span>
          <h2 className="font-serif text-3xl sm:text-[2.4rem] mt-3">
            {t.trust.title}
          </h2>
        </div>
        <div className="grid md:grid-cols-2 gap-x-12 gap-y-10 max-w-4xl mx-auto">
          {t.trust.rows.map((r, i) => (
            <div key={r.title} className="flex gap-4">
              <div className="flex-shrink-0">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-rouge-soft text-rouge-deep text-sm font-semibold">
                  {i + 1}
                </span>
              </div>
              <div>
                <h3 className="font-semibold text-[17px] mb-1.5">{r.title}</h3>
                <p className="text-ink-soft leading-relaxed">{r.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ============================ Final CTA ============================ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-paper-grain" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 py-24 text-center">
          <div className="font-serif text-5xl mb-6 text-rouge">囍</div>
          <h2 className="font-serif text-3xl sm:text-[2.2rem] mb-5">
            準備好，為這場婚禮開一個專屬空間了嗎？
          </h2>
          <p className="text-ink-soft mb-10 max-w-xl mx-auto leading-relaxed">
            建立後會得到兩個專屬連結：一個能編輯、一個只能瀏覽。
            把編輯連結傳給另一半和爸媽，把瀏覽連結傳給賓客就可以了。
          </p>
          <Button href="/project/create" size="lg">
            {t.cta.start}
          </Button>
        </div>
      </section>
    </>
  );
}

function DashboardPreview() {
  return (
    <div className="relative">
      <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-rouge-tint blur-3xl opacity-70" />
      <div className="absolute -bottom-8 -left-4 w-40 h-40 rounded-full bg-plum-soft blur-3xl opacity-60" />

      <div className="relative aspect-[5/6] rounded-2xl bg-gradient-to-br from-rouge-tint via-paper-deep/50 to-paper-cool p-5 shadow-[var(--shadow-lift)] border border-line">
        <div className="bg-white rounded-xl h-full p-6 flex flex-col border border-line-soft">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-ink-mute tracking-widest font-medium">
              WEDDING PROJECT
            </span>
            <span className="pill pill-jade text-[10px]">即時同步</span>
          </div>
          <div className="font-serif text-3xl mb-1 mt-1">
            明洋 <span className="text-rouge">&</span> 雅婷
          </div>
          <div className="text-sm text-ink-soft mb-7">
            訂婚 2026.03.21 ・ 結婚 2026.04.18
          </div>

          <div className="grid grid-cols-2 gap-3 flex-1 text-sm">
            <MiniTile label="賓客名單" value="184 / 220" tone="rouge" />
            <MiniTile label="預算進度" value="68%" tone="gold" />
            <MiniTile label="桌位圖" value="18 桌" tone="plum" />
            <MiniTile label="紅包帳本" value="NT$ 142,800" tone="jade" />
            <MiniTile label="待辦事項" value="6 件" tone="rouge" />
            <MiniTile label="當日流程" value="22 段" tone="plum" />
          </div>

          <div className="mt-6 pt-4 border-t border-line-soft text-xs text-ink-mute">
            最後同步：5 分鐘前 · 由「媽媽」更新
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "rouge" | "plum" | "gold" | "jade";
}) {
  const toneClass = {
    rouge: "bg-rouge-tint",
    plum: "bg-plum-soft/40",
    gold: "bg-gold-soft/40",
    jade: "bg-jade-soft/50",
  }[tone];
  return (
    <div className={`rounded-lg ${toneClass} border border-line-soft p-3`}>
      <div className="text-[11px] text-ink-soft mb-1">{label}</div>
      <div className="font-semibold text-ink text-[15px]">{value}</div>
    </div>
  );
}
