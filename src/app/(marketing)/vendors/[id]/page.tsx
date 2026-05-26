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

        <div className="mt-6 pt-6 border-t border-line-soft text-xs text-ink-soft">
          要把這家廠商加入你的婚禮專案？
          請開啟編輯模式（`/p/[你的編輯連結]`），到「預算」或「筆記」自行新增。
          下一版會推出「一鍵加入專案」功能。
        </div>
      </section>
    </article>
  );
}
