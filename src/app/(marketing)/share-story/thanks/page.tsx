import Link from "next/link";

export const metadata = { title: "謝謝你的故事 — WeddingDoor" };
export const dynamic = "force-static";

export default function ThanksPage() {
  return (
    <main className="max-w-md mx-auto px-5 py-20 text-center">
      <div className="text-6xl mb-5">💗</div>
      <h1 className="font-serif text-3xl text-ink mb-3 leading-tight">
        收到了！
      </h1>
      <p className="text-[14px] text-ink-soft leading-[1.85] mb-8">
        審核時間約 1-3 工作天。
        <br />
        通過後會出現在首頁的「真實使用者故事」區塊。
      </p>
      <Link
        href="/"
        className="inline-block px-6 py-3 rounded-full bg-rouge text-white font-medium text-[14px] hover:bg-rouge-deep"
      >
        回首頁 →
      </Link>
    </main>
  );
}
