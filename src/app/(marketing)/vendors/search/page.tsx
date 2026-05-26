import Link from "next/link";
import { searchVendors, vendorFacets, VENDOR_CATEGORY_LABEL, VENDOR_REGIONS } from "@/lib/vendors";
import type { VendorCategory, VendorRegion } from "@/lib/vendors";
import { AddressAutocomplete } from "@/components/site/address-autocomplete";

export const metadata = { title: "廠商搜尋" };

interface PageProps {
  searchParams: Promise<{
    c?: string;
    city?: string;
    region?: string;
    q?: string;
    address?: string;
    lat?: string;
    lng?: string;
  }>;
}

const PRICE_LABEL: Record<string, string> = {
  $: "經濟",
  $$: "中價",
  $$$: "高價",
  $$$$: "頂級",
};

export default async function VendorsSearchPage({ searchParams }: PageProps) {
  const sp = await searchParams;

  const category = (sp.c && sp.c in VENDOR_CATEGORY_LABEL
    ? (sp.c as VendorCategory)
    : undefined);
  const region = (sp.region && VENDOR_REGIONS.includes(sp.region as VendorRegion)
    ? (sp.region as VendorRegion)
    : undefined);
  const city = sp.city || undefined;
  const query = sp.q || undefined;

  const [vendors, facets] = await Promise.all([
    searchVendors({ category, city, region, query }),
    vendorFacets(),
  ]);

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16">
      <header className="mb-10">
        <span className="pill pill-rouge mb-3">廠商目錄</span>
        <h1 className="font-serif text-3xl sm:text-[2.6rem] mt-2 mb-2">
          找你的婚禮夥伴
        </h1>
        <p className="text-ink-soft text-[15px] max-w-2xl leading-relaxed">
          目前收錄 {facets.total} 家台灣婚禮相關廠商。
          所有資料皆為公開資訊或廠商自願加入，本站不收取仲介費、不轉介個資。
        </p>
      </header>

      {/* Search form */}
      <form
        className="card-soft p-5 sm:p-6 mb-8 grid lg:grid-cols-[1.4fr,1fr,auto,auto,auto] gap-3 items-end"
        action="/vendors/search"
      >
        <AddressAutocomplete
          defaultValue={sp.address ?? ""}
          name="address"
          cityFieldId="vcity"
          latFieldId="vlat"
          lngFieldId="vlng"
          label="地點 / 地址（自動建議）"
          placeholder="輸入地址（例：台北市信義區）"
        />
        {/* hidden fields populated by the autocomplete on pick */}
        <input
          type="hidden"
          id="vcity"
          name="city"
          defaultValue={city ?? ""}
        />
        <input type="hidden" id="vlat" name="lat" defaultValue={sp.lat ?? ""} />
        <input type="hidden" id="vlng" name="lng" defaultValue={sp.lng ?? ""} />

        <div>
          <label htmlFor="vq" className="text-xs text-ink-soft block mb-1.5">
            關鍵字
          </label>
          <input
            id="vq"
            name="q"
            defaultValue={query ?? ""}
            placeholder="店名、風格…"
            className="w-full px-3 py-2 rounded-md border border-line bg-white text-ink focus:outline-none focus:ring-2 focus:ring-rouge/30 focus:border-rouge"
          />
        </div>
        <div>
          <label htmlFor="vcat" className="text-xs text-ink-soft block mb-1.5">
            類別
          </label>
          <select
            id="vcat"
            name="c"
            defaultValue={category ?? ""}
            className="px-3 py-2 rounded-md border border-line bg-white text-ink focus:outline-none focus:ring-2 focus:ring-rouge/30 focus:border-rouge min-w-[10rem]"
          >
            <option value="">所有類別</option>
            {(Object.entries(VENDOR_CATEGORY_LABEL) as [VendorCategory, string][]).map(
              ([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ),
            )}
          </select>
        </div>
        <div>
          <label htmlFor="vregion" className="text-xs text-ink-soft block mb-1.5">
            區域
          </label>
          <select
            id="vregion"
            name="region"
            defaultValue={region ?? ""}
            className="px-3 py-2 rounded-md border border-line bg-white text-ink focus:outline-none focus:ring-2 focus:ring-rouge/30 focus:border-rouge min-w-[8rem]"
          >
            <option value="">全台灣</option>
            {VENDOR_REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="btn-primary inline-flex items-center justify-center px-6 py-2 rounded-md text-white text-sm font-medium"
        >
          搜尋
        </button>
      </form>

      {/* Active filters */}
      {(category || region || city || query || sp.address) && (
        <div className="mb-6 flex items-center gap-2 flex-wrap text-xs text-ink-soft">
          <span>篩選：</span>
          {sp.address && <FilterChip label={`📍 ${sp.address}`} />}
          {category && <FilterChip label={VENDOR_CATEGORY_LABEL[category]} />}
          {region && <FilterChip label={region} />}
          {city && <FilterChip label={city} />}
          {query && <FilterChip label={`「${query}」`} />}
          <Link href="/vendors/search" className="ml-2 text-rouge hover:text-rouge-deep">
            清除全部
          </Link>
        </div>
      )}

      <p className="text-sm text-ink-soft mb-5">
        找到 <strong className="text-ink">{vendors.length}</strong> 家廠商
      </p>

      {vendors.length === 0 ? (
        <div className="card-soft p-12 text-center">
          <p className="text-ink-soft mb-4">
            目前條件下沒有相符的廠商。
          </p>
          <Link
            href="/vendors/search"
            className="group inline-flex items-center gap-1.5 text-rouge hover:text-rouge-deep text-sm"
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              fill="none"
              className="transition-transform group-hover:-translate-x-0.5"
              aria-hidden
            >
              <path d="M6.5 1.5L3 5l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            清除篩選，看全部廠商
          </Link>
        </div>
      ) : (
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {vendors.map((v) => (
            <li key={v.id}>
              <Link
                href={`/vendors/${v.id}`}
                className="card-soft p-5 block group hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] transition-all h-full"
              >
                {v.photoUrl && (
                  <div className="aspect-[4/3] mb-4 rounded-lg overflow-hidden bg-paper-deep">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={v.photoUrl}
                      alt=""
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                )}
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className="pill pill-plum text-[10px]">
                    {VENDOR_CATEGORY_LABEL[v.category]}
                  </span>
                  {v.featured && (
                    <span className="pill pill-gold text-[10px]">精選</span>
                  )}
                  {v.priceRange && (
                    <span className="text-xs text-ink-soft">
                      {v.priceRange} {PRICE_LABEL[v.priceRange as keyof typeof PRICE_LABEL] ?? ""}
                    </span>
                  )}
                </div>
                <h3 className="font-semibold text-[17px] mb-1 group-hover:text-rouge transition-colors">
                  {v.name}
                </h3>
                {v.city && (
                  <p className="text-xs text-ink-soft mb-2">📍 {v.city}</p>
                )}
                {v.description && (
                  <p className="text-sm text-ink-soft leading-relaxed line-clamp-3">
                    {v.description}
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function FilterChip({ label }: { label: string }) {
  return <span className="pill pill-rouge">{label}</span>;
}
