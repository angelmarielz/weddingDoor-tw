import Link from "next/link";
import { notFound } from "next/navigation";
import { getVendor, VENDOR_CATEGORY_LABEL } from "@/lib/vendors";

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
      <Link
        href="/vendors/search"
        className="text-sm text-ink-soft hover:text-rouge mb-6 inline-block"
      >
        ← 回廠商目錄
      </Link>

      <header className="mb-8">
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
        <h1 className="font-serif text-3xl sm:text-[2.6rem] mb-3">
          {vendor.name}
        </h1>
        {vendor.city && (
          <p className="text-ink-soft">📍 {vendor.city}</p>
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

      {vendor.description && (
        <div className="card-soft p-6 sm:p-8 mb-8">
          <p className="text-ink leading-[1.95] whitespace-pre-line">
            {vendor.description}
          </p>
        </div>
      )}

      <section className="card-soft p-6 sm:p-8 space-y-4">
        <h2 className="font-serif text-xl">聯絡資訊</h2>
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

        <div className="mt-6 pt-6 border-t border-line-soft">
          <div className="text-sm font-medium text-ink mb-2">
            要把這家廠商加入你的婚禮專案？
          </div>
          <p className="text-xs text-ink-soft leading-relaxed mb-3">
            打開你的婚禮專案，到「預算」新增一筆項目、到「筆記」開一頁專屬廠商紀錄頁，方便後續通話與議價時做紀錄。
            下一版會推出「一鍵加入專案」功能。
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href="/projects"
              className="text-xs px-3 py-1.5 rounded-full bg-rouge-tint text-rouge-deep hover:bg-rouge hover:text-paper transition-colors"
            >
              我的婚禮專案
            </a>
            <a
              href="/project/create"
              className="text-xs px-3 py-1.5 rounded-full bg-paper border border-line text-ink-soft hover:text-rouge hover:border-rouge-soft transition-colors"
            >
              建立新專案
            </a>
          </div>
        </div>
      </section>
    </article>
  );
}
