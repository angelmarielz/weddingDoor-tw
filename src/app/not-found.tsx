import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { BackLink } from "@/components/ui/back-link";
import { t } from "@/messages/zh-TW";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="text-rouge text-sm tracking-widest mb-3">404</p>
        <h1 className="font-serif text-3xl mb-4">{t.page404.title}</h1>
        <p className="text-ink-soft mb-8">{t.page404.body}</p>
        <div className="inline-block">
          <BackLink href="/" className="text-rouge">
            回首頁
          </BackLink>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
