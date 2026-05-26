import Link from "next/link";
import { t } from "@/messages/zh-TW";

export function SiteFooter() {
  const year = new Date().getFullYear();
  const copyright = t.footer.copyright.replace("{year}", String(year));

  return (
    <footer className="mt-24 border-t border-line bg-paper-deep/40">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="font-serif text-xl text-rouge mb-3">
            囍 {t.brand.name}
          </div>
          <p className="text-sm text-ink-soft leading-relaxed max-w-md">
            {t.brand.tagline}
          </p>
        </div>

        <div className="text-sm">
          <h4 className="font-semibold text-ink mb-3">籌備工具</h4>
          <ul className="space-y-2 text-ink-soft">
            <li><Link href="/guest-list" className="hover:text-rouge">賓客名單</Link></li>
            <li><Link href="/budget" className="hover:text-rouge">預算試算</Link></li>
            <li><Link href="/seating-chart" className="hover:text-rouge">桌位圖</Link></li>
            <li><Link href="/checklist" className="hover:text-rouge">籌備清單</Link></li>
            <li><Link href="/timeline" className="hover:text-rouge">當日流程</Link></li>
          </ul>
        </div>

        <div className="text-sm">
          <h4 className="font-semibold text-ink mb-3">其他</h4>
          <ul className="space-y-2 text-ink-soft">
            <li><Link href="/vendors" className="hover:text-rouge">廠商目錄</Link></li>
            <li><Link href="/customs" className="hover:text-rouge">{t.nav.customs}</Link></li>
            <li><Link href="/business" className="hover:text-rouge">{t.nav.business}</Link></li>
            <li><Link href="/privacy" className="hover:text-rouge">{t.footer.privacy}</Link></li>
            <li><Link href="/terms" className="hover:text-rouge">{t.footer.terms}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-5 text-xs text-ink-soft">
          {copyright}
        </div>
      </div>
    </footer>
  );
}
