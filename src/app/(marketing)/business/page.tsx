import { Button } from "@/components/ui/button";

export const metadata = { title: "廠商入駐" };

export default function BusinessPage() {
  return (
    <article>
      <section className="relative overflow-hidden bg-hero-tint">
        <div className="absolute inset-0 bg-paper-grain opacity-70 pointer-events-none" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 py-16 sm:py-20 text-center flex flex-col items-center">
          <span className="pill pill-rouge mb-5">✦ 廠商專區 · Business</span>
          <h1 className="font-serif text-[2rem] sm:text-[2.6rem] leading-[1.15] tracking-tight text-ink mb-5">
            把你的服務介紹給正在籌備婚禮的新人
          </h1>
          <p className="text-[17px] text-ink-soft leading-relaxed max-w-2xl">
            如果你是婚禮顧問、新祕、攝影師、樂團、花藝、喜餅店或會館，
            加入我們的廠商目錄，讓正在籌備婚禮的新人在搜尋時看到你。
            基本入駐免費，沒有所謂的 SEO 抽成、不需要被動式扣款。
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
        <div className="space-y-10">
        <section>
          <h2 className="font-serif text-2xl mb-3">基本入駐（免費）</h2>
          <ul className="list-disc pl-6 space-y-1 text-ink-soft">
            <li>店家名稱、簡介、地點、聯絡方式</li>
            <li>類別與縣市可被搜尋</li>
            <li>最多 3 張代表作品照片</li>
            <li>新人可從你的頁面直接「加入到我的婚禮預算」</li>
          </ul>
        </section>

        <section>
          <h2 className="font-serif text-2xl mb-3">店家工作台（建立中）</h2>
          <p className="text-ink-soft leading-relaxed">
            我們正在建構提供給專業婚禮顧問的工作台，包含同時管理多場婚禮、
            排程儀表板、客戶共用編輯空間等功能。預計於下一版本推出。
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl mb-3">如何加入</h2>
          <p className="text-ink-soft leading-relaxed mb-4">
            目前廠商入駐採人工審核（避免名單灌水）。
            請寄信到 <code className="bg-paper-deep px-2 py-0.5 rounded">vendors@example.tw</code>，
            提供以下資料：
          </p>
          <ul className="list-disc pl-6 space-y-1 text-ink-soft mb-4">
            <li>店家名稱、統編、營業地址</li>
            <li>負責人姓名與聯絡電話</li>
            <li>服務類別（婚宴會館 / 新祕 / 攝影 / …）</li>
            <li>3 - 5 張代表作品（直接附在信件中）</li>
            <li>簡介 200 字以內</li>
          </ul>
          <Button href="mailto:vendors@example.tw" size="lg">
            寄信申請入駐
          </Button>
        </section>
        </div>
      </div>
    </article>
  );
}
