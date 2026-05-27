import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { CreateProjectForm } from "./create-form";

export const metadata = {
  title: "建立婚禮專案",
  description:
    "三秒鐘建立一個只屬於你們兩人的婚禮籌備空間。免註冊，可隨時分享給家人協作。",
};

export default function CreateProjectPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-2xl px-4 sm:px-6 py-16 sm:py-20">
          <div className="card-soft p-4 mb-8 bg-rouge-tint/30 border-rouge-soft/50 flex items-start gap-3">
            <span className="text-rouge text-xl flex-shrink-0" aria-hidden>✦</span>
            <div className="flex-1 text-sm">
              <div className="font-medium text-ink mb-0.5">
                先做 3 分鐘婚禮性格測驗？
              </div>
              <p className="text-[12.5px] text-ink-soft leading-relaxed">
                測完會幫你**自動預填整個空間**（事件、預算、針對性提醒），比這裡的空白表單更省事。
                <a href="/project/wizard" className="text-rouge hover:underline ml-1">
                  去測驗 →
                </a>
              </p>
            </div>
          </div>

          <p className="text-rouge text-sm tracking-widest mb-3">
            建立空白專案（跳過測驗）
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl mb-4">
            為這場婚禮，開一個專屬網址
          </h1>
          <p className="text-ink-soft leading-relaxed mb-10">
            不需要 Email、不需要密碼、不需要綁定任何帳號。建立後我們會給你兩個連結：
            一個能編輯（給你和另一半 / 父母），另一個只能瀏覽（給賓客或工作人員）。
            連結就是你的「鑰匙」，建議馬上收藏到 LINE 或瀏覽器書籤。
          </p>

          <CreateProjectForm />

          <div className="mt-10 p-5 rounded-lg bg-paper-deep/60 border border-line text-sm text-ink-soft">
            <strong className="text-ink">隱私說明：</strong>
            我們不會公開你的專案，也不會用你的資料去推薦廠商或寄送 Email。
            任何時候你都可以從專案設定中匯出所有資料或永久刪除整個空間。
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
