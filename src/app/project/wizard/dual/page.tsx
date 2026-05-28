import type { Metadata } from "next";
import Link from "next/link";
import { StartForm } from "./start-form";

export const metadata: Metadata = {
  title: "雙人籌備測驗 — 兩人各自回答，最後合併",
  description: "邀請另一半一起做婚禮籌備測驗。兩人各填各的，最後系統幫你們對答案、找出共識。",
};

export default function DualWizardLandingPage() {
  return (
    <main className="min-h-screen bg-paper flex flex-col">
      <div className="sticky top-0 z-30 bg-paper/90 backdrop-blur border-b border-line-soft">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 py-2.5 flex items-center gap-3">
          <Link
            href="/project/wizard"
            className="text-ink-soft hover:text-rouge text-sm"
          >
            ← 改回個人測驗
          </Link>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <div className="w-full max-w-2xl">
          <header className="text-center mb-10">
            <span className="pill pill-plum mb-4">👫 雙人模式</span>
            <h1 className="font-serif text-[2.2rem] sm:text-[2.7rem] leading-[1.15] tracking-tight text-ink mb-4">
              和另一半
              <br />
              一起對答案
            </h1>
            <p className="text-ink-soft text-[15px] leading-relaxed max-w-lg mx-auto">
              不用緊張，這不是測「合不合」的測驗。
              兩個人各自回答 20 題，系統會找出你們意見一致的地方、
              還有需要再聊一下的地方。
            </p>
          </header>

          <div className="card-soft p-6 sm:p-8">
            <StartForm />
          </div>

          <section className="mt-10 grid sm:grid-cols-3 gap-4">
            <Step
              num="1"
              title="開啟雙人連結"
              desc="填好兩個人的名字，系統會給你兩條專屬連結。"
            />
            <Step
              num="2"
              title="各自回答"
              desc="把對方的那條連結傳給他/她，兩人可以隨時、各自填，互不干擾。"
            />
            <Step
              num="3"
              title="一起看結果"
              desc="兩人都填完後，畫面會顯示對的、不一樣的答案，一起決定怎麼處理。"
            />
          </section>
        </div>
      </div>
    </main>
  );
}

function Step({
  num,
  title,
  desc,
}: {
  num: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="card-soft p-4">
      <div className="flex items-center justify-center w-9 h-9 rounded-full bg-plum-soft text-plum-deep font-semibold mb-3">
        {num}
      </div>
      <h3 className="font-serif text-lg text-ink mb-1.5">{title}</h3>
      <p className="text-[12.5px] text-ink-soft leading-relaxed">{desc}</p>
    </div>
  );
}
