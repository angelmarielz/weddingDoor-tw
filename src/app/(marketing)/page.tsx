import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardTitle } from "@/components/ui/card";
import { t } from "@/messages/zh-TW";

export default function HomePage() {
  return (
    <>
      {/* ============================ Hero ============================ */}
      <section className="relative overflow-hidden bg-paper-grain">
        <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-rouge/10 to-transparent pointer-events-none" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-20 sm:py-28 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-rouge font-medium text-sm tracking-widest mb-4">
              {t.brand.tagline}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl leading-[1.15] tracking-tight text-ink mb-6">
              {t.hero.title}
            </h1>
            <p className="text-lg text-ink-soft leading-relaxed mb-8 max-w-xl">
              {t.hero.subtitle}
            </p>

            <ul className="space-y-2 mb-10 text-ink-soft">
              {[t.hero.bulletA, t.hero.bulletB, t.hero.bulletC].map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <span className="text-rouge mt-1">✦</span>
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
            <p className="mt-3 text-xs text-ink-soft">{t.cta.startSub}</p>
          </div>

          <div className="relative">
            <div className="aspect-[4/5] rounded-2xl bg-gradient-to-br from-rouge/15 via-paper-deep to-gold/15 p-6 shadow-xl border border-line">
              <div className="bg-white rounded-xl h-full p-6 flex flex-col">
                <div className="text-xs text-ink-soft tracking-widest mb-1">
                  WEDDING PROJECT
                </div>
                <div className="font-serif text-2xl mb-1">
                  明洋 <span className="text-rouge">&</span> 雅婷
                </div>
                <div className="text-sm text-ink-soft mb-6">
                  訂婚 2026.03.21 ・ 結婚 2026.04.18
                </div>

                <div className="grid grid-cols-2 gap-3 flex-1 text-sm">
                  <MiniTile label="賓客名單" value="184 / 220" />
                  <MiniTile label="預算" value="68%" />
                  <MiniTile label="桌位圖" value="18 桌" />
                  <MiniTile label="紅包帳本" value="NT$ 142,800" />
                  <MiniTile label="待辦事項" value="6 件" />
                  <MiniTile label="當日流程" value="22 段" />
                </div>

                <div className="mt-6 pt-4 border-t border-line text-xs text-ink-soft">
                  最後同步：5 分鐘前 · 由「媽媽」更新
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="divider-rouge max-w-3xl mx-auto" />

      {/* ============================ Why ============================ */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-20">
        <h2 className="font-serif text-3xl sm:text-4xl text-center mb-4">
          {t.features.sectionTitle}
        </h2>
        <p className="text-center text-ink-soft max-w-2xl mx-auto mb-12">
          {t.features.sectionSubtitle}
        </p>

        <div className="grid md:grid-cols-3 gap-6">
          {t.features.cards.map((c) => (
            <Card key={c.title}>
              <CardTitle>{c.title}</CardTitle>
              <CardBody>{c.body}</CardBody>
            </Card>
          ))}
        </div>
      </section>

      {/* ============================ Tools grid ============================ */}
      <section className="bg-paper-deep/30 border-y border-line">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-20">
          <h2 className="font-serif text-3xl sm:text-4xl text-center mb-4">
            {t.toolsGrid.title}
          </h2>
          <p className="text-center text-ink-soft max-w-2xl mx-auto mb-12">
            {t.toolsGrid.subtitle}
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {t.toolsGrid.items.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="card-soft p-6 group hover:border-rouge transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-lg group-hover:text-rouge transition-colors">
                    {item.title}
                  </h3>
                  <span className="text-rouge opacity-0 group-hover:opacity-100 transition-opacity">
                    →
                  </span>
                </div>
                <p className="text-ink-soft text-sm leading-relaxed">
                  {item.body}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ Trust ============================ */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-20">
        <h2 className="font-serif text-3xl sm:text-4xl text-center mb-12">
          {t.trust.title}
        </h2>
        <div className="grid md:grid-cols-2 gap-x-12 gap-y-8 max-w-4xl mx-auto">
          {t.trust.rows.map((r) => (
            <div key={r.title}>
              <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                <span className="text-rouge">●</span>
                {r.title}
              </h3>
              <p className="text-ink-soft leading-relaxed">{r.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============================ Final CTA ============================ */}
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-20 text-center">
        <div className="font-serif text-3xl sm:text-4xl mb-6 text-rouge">囍</div>
        <h2 className="font-serif text-3xl mb-4">
          準備好，為這場婚禮開一個專屬空間了嗎？
        </h2>
        <p className="text-ink-soft mb-8 max-w-xl mx-auto">
          建立後會得到兩個專屬連結：一個能編輯、一個只能瀏覽。把編輯連結傳給另一半和爸媽，把瀏覽連結傳給賓客就可以了。
        </p>
        <Button href="/project/create" size="lg">
          {t.cta.start}
        </Button>
      </section>
    </>
  );
}

function MiniTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-paper-deep/40 border border-line p-3">
      <div className="text-xs text-ink-soft mb-1">{label}</div>
      <div className="font-semibold text-ink">{value}</div>
    </div>
  );
}
