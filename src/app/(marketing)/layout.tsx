import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { FestiveBackground } from "@/components/site/festive-background";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <FestiveBackground />
      <SiteHeader />
      <main className="flex-1 relative z-10">{children}</main>
      <div className="relative z-10">
        <SiteFooter />
      </div>
    </>
  );
}
