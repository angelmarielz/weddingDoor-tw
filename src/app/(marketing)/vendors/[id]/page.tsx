import Link from "next/link";
import { notFound } from "next/navigation";
import { getVendor, VENDOR_CATEGORY_LABEL } from "@/lib/vendors";
import { BackLink } from "@/components/ui/back-link";

interface PageProps {
  params: Promise<{ id: string }>;
}

const PRICE_LABEL: Record<string, string> = {
  $: "經濟",
  $$: "中價位",
  $$$: "高價位",
  $$$$: "頂級",
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const vendor = await getVendor(id);
  if (!vendor) return { title: "找不到此廠商" };
  return {
    title: vendor.name,
    description: vendor.description ?? `${vendor.name} · ${VENDOR_CATEGORY_LABEL[vendor.category]}`,
  };
}

export default async function VendorDetailPage({ params }: PageProps) {
  const { id } = await params;
  const vendor = await getVendor(id);
  if (!vendor) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-16">
      <BackLink href="/vendors/search" className="mb-6">
        回廠商目錄
      </BackLink>

      {/* ── Title block ── */}
      <header className="mb-8">
        <h1 className="font-serif text-3xl sm:text-[2.6rem] leading-[1.15] tracking-tight mb-4">
          {vendor.name}
        </h1>

        {/* Tags moved below the name */}
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className="pill pill-plum">
            {VENDOR_CATEGORY_LABEL[vendor.category]}
          </span>
          {vendor.featured && <span className="pill pill-gold">精選</span>}
          {vendor.priceRange && (
            <span className="pill pill-muted">
              {vendor.priceRange} {PRICE_LABEL[vendor.priceRange] ?? ""}
            </span>
          )}
        </div>

        {vendor.city && (
          <p className="text-ink-soft text-[15px] inline-flex items-center gap-1.5">
            <span aria-hidden>📍</span>
            <span>{vendor.city}</span>
          </p>
        )}
      </header>

      {vendor.photoUrl && (
        <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-line-soft mb-8 bg-paper-deep">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={vendor.photoUrl}
            alt={vendor.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* ── 簡介 ── */}
      {vendor.description && (
        <section className="card-soft p-6 sm:p-8 mb-6 relative overflow-hidden">
          <span
            className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-plum-soft/40 blur-2xl pointer-events-none"
            aria-hidden
          />
          <div className="relative">
            <div className="flex items-center gap-2 mb-4">
              <span
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-plum-soft text-plum-deep text-base"
                aria-hidden
              >
                📝
              </span>
              <h2 className="font-serif text-lg text-ink">簡介</h2>
            </div>
            <p className="text-ink leading-[1.95] whitespace-pre-line text-[15px]">
              {vendor.description}
            </p>
          </div>
        </section>
      )}

      {/* ── 聯絡資訊 ── */}
      <section className="card-soft p-6 sm:p-8 mb-6 relative overflow-hidden">
        <span
          className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-rouge-tint/50 blur-2xl pointer-events-none"
          aria-hidden
        />
        <div className="relative">
          <div className="flex items-center gap-2 mb-4">
            <span
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-rouge-tint text-rouge-deep text-base"
              aria-hidden
            >
              📞
            </span>
            <h2 className="font-serif text-lg text-ink">聯絡資訊</h2>
          </div>

          {(vendor.contactPhone || vendor.contactEmail || vendor.website) ? (
            <dl className="space-y-3 text-sm">
              {vendor.contactPhone && (
                <div className="grid grid-cols-[5rem,1fr] gap-3">
                  <dt className="text-ink-soft">電話</dt>
                  <dd>
                    <a
                      href={`tel:${vendor.contactPhone}`}
                      className="text-rouge hover:text-rouge-deep"
                    >
                      {vendor.contactPhone}
                    </a>
                  </dd>
                </div>
              )}
              {vendor.contactEmail && (
                <div className="grid grid-cols-[5rem,1fr] gap-3">
                  <dt className="text-ink-soft">Email</dt>
                  <dd>
                    <a
                      href={`mailto:${vendor.contactEmail}`}
                      className="text-rouge hover:text-rouge-deep"
                    >
                      {vendor.contactEmail}
                    </a>
                  </dd>
                </div>
              )}
              {vendor.website && (
                <div className="grid grid-cols-[5rem,1fr] gap-3">
                  <dt className="text-ink-soft">官網</dt>
                  <dd>
                    <a
                      href={vendor.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-rouge hover:text-rouge-deep break-all"
                    >
                      {vendor.website.replace(/^https?:\/\//, "")} ↗
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          ) : (
            <p className="text-sm text-ink-soft italic">
              廠商尚未提供聯絡資訊。
            </p>
          )}
        </div>
      </section>

      {/* ── 加入專案 ── */}
      <section className="rounded-2xl p-6 sm:p-7 bg-gradient-to-br from-rouge-tint/40 via-paper-deep/30 to-plum-soft/30 border border-line-soft">
        <div className="flex items-start gap-3 mb-3">
          <span
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-rouge text-paper text-base flex-shrink-0"
            aria-hidden
          >
            ✦
          </span>
          <div className="flex-1 min-w-0">
            <h2 className="font-serif text-lg text-ink leading-tight">
              加入你的婚禮專案
            </h2>
            <p className="text-xs text-ink-soft leading-relaxed mt-1">
              打開你的婚禮專案 → 到「預算」新增一筆項目 → 到「筆記」開一頁專屬廠商紀錄頁，方便後續通話與議價時做紀錄。
              下一版會推出「一鍵加入專案」功能。
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          <a
            href="/projects"
            className="text-xs px-3 py-1.5 rounded-full bg-rouge text-paper hover:bg-rouge-deep transition-colors"
          >
            我的婚禮專案 →
          </a>
          <a
            href="/project/create"
            className="text-xs px-3 py-1.5 rounded-full bg-paper border border-line text-ink-soft hover:text-rouge hover:border-rouge-soft transition-colors"
          >
            建立新專案
          </a>
        </div>
      </section>
    </article>
  );
}
