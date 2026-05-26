import Link from "next/link";

export const metadata = { title: "婚禮網站" };

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function WeddingWebsitePlaceholder({ params }: PageProps) {
  const { slug } = await params;
  return (
    <main className="min-h-screen bg-paper">
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <p className="text-rouge tracking-widest text-xs mb-3">婚禮網站</p>
        <h1 className="font-serif text-3xl mb-4">
          /{slug}
        </h1>
        <p className="text-ink-soft">
          這個婚禮網站還沒有發佈。
          請新人在專案的「婚禮網站」頁面編輯內容並發佈後，這個網址就會顯示完整的婚禮資訊。
        </p>
        <Link href="/" className="text-rouge mt-8 inline-block">
          ← 結婚啦首頁
        </Link>
      </div>
    </main>
  );
}
