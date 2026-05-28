import Link from "next/link";
import { t } from "@/messages/zh-TW";

export function SiteFooter() {
  const year = new Date().getFullYear();
  const copyright = t.footer.copyright.replace("{year}", String(year));

  return (
    <footer className="mt-24 border-t border-line-soft bg-paper-cool/60">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14 grid gap-10 md:grid-cols-5">
        <div className="md:col-span-2">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-4">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-rouge text-white text-sm font-bold">
              囍
            </span>
            <span className="font-serif text-[22px] text-ink">{t.brand.name}</span>
          </Link>
          <p className="text-sm text-ink-soft leading-relaxed max-w-md">
            {t.brand.positioning}
          </p>
        </div>

        <div className="text-sm">
          <h4 className="font-semibold text-ink mb-3 text-[13px] tracking-wider uppercase">
            籌備工具
          </h4>
          <ul className="space-y-2 text-ink-soft">
            <li><Link href="/guest-list" className="hover:text-rouge transition-colors">賓客名單</Link></li>
            <li><Link href="/budget" className="hover:text-rouge transition-colors">預算試算</Link></li>
            <li><Link href="/seating-chart" className="hover:text-rouge transition-colors">桌位圖</Link></li>
            <li><Link href="/checklist" className="hover:text-rouge transition-colors">籌備清單</Link></li>
            <li><Link href="/timeline" className="hover:text-rouge transition-colors">當日流程</Link></li>
          </ul>
        </div>

        <div className="text-sm">
          <h4 className="font-semibold text-ink mb-3 text-[13px] tracking-wider uppercase">
            探索與知識
          </h4>
          <ul className="space-y-2 text-ink-soft">
            <li><Link href="/learn/diamond" className="hover:text-rouge transition-colors">💎 鑽石入門</Link></li>
            <li><Link href="/learn/glossary" className="hover:text-rouge transition-colors">📚 術語百科</Link></li>
            <li><Link href="/customs" className="hover:text-rouge transition-colors">🪄 {t.nav.customs}</Link></li>
            <li><Link href="/jewelry-style" className="hover:text-rouge transition-colors">✨ 婚戒風格測驗</Link></li>
            <li><Link href="/dress-style" className="hover:text-rouge transition-colors">👗 婚紗風格測驗</Link></li>
            <li><Link href="/floral-style" className="hover:text-rouge transition-colors">🌺 花藝風格測驗</Link></li>
            <li><Link href="/learn/wedding-day-games" className="hover:text-rouge transition-colors">🎉 婚禮當天闖關包</Link></li>
            <li><Link href="/learn/guest-bingo" className="hover:text-rouge transition-colors">🎯 賓客 Bingo 卡</Link></li>
            <li><Link href="/reference/wedding-dates" className="hover:text-rouge transition-colors">✦ 農民曆好日子</Link></li>
            <li><Link href="/reference/red-envelope" className="hover:text-rouge transition-colors">🧧 紅包行情表</Link></li>
          </ul>
        </div>

        <div className="text-sm">
          <h4 className="font-semibold text-ink mb-3 text-[13px] tracking-wider uppercase">
            更多
          </h4>
          <ul className="space-y-2 text-ink-soft">
            <li><Link href="/vendors" className="hover:text-rouge transition-colors">廠商目錄</Link></li>
            <li><Link href="/share-story" className="hover:text-rouge transition-colors">💗 分享你的故事</Link></li>
            <li><Link href="/business" className="hover:text-rouge transition-colors">{t.nav.business}</Link></li>
            <li><Link href="/install" className="hover:text-rouge transition-colors">📱 加入主畫面</Link></li>
            <li><Link href="/privacy" className="hover:text-rouge transition-colors">{t.footer.privacy}</Link></li>
            <li><Link href="/terms" className="hover:text-rouge transition-colors">{t.footer.terms}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line-soft">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-5 text-xs text-ink-mute">
          {copyright}
        </div>
      </div>
    </footer>
  );
}
