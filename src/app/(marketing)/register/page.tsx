import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { registerAction } from "./actions";

export const metadata = { title: "註冊" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; err?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/projects");
  const sp = await searchParams;

  return (
    <article>
      <section className="relative overflow-hidden bg-hero-tint">
        <div className="absolute inset-0 bg-paper-grain opacity-70 pointer-events-none" />
        <div className="relative mx-auto max-w-md px-4 sm:px-6 pt-14 pb-8 text-center flex flex-col items-center">
          <span className="pill pill-rouge mb-5">✦ 註冊</span>
          <h1 className="font-serif text-[2rem] sm:text-[2.4rem] leading-[1.15] tracking-tight text-ink mb-3">
            建立 WeddingDoor 帳號
          </h1>
          <p className="text-[15px] text-ink-soft leading-relaxed max-w-sm">
            註冊免費。之後新建立的專案會自動跟帳號連動，登入後一處看完。
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-md px-4 sm:px-6 pt-6 pb-12">
        <form action={registerAction} className="card-soft p-6 space-y-4">
          {sp.err && (
            <div className="text-xs text-rouge bg-rouge-tint border border-rouge-soft rounded px-3 py-2">
              {decodeURIComponent(sp.err)}
            </div>
          )}
          <div>
            <label htmlFor="name" className="text-xs text-ink-soft mb-1 block">
              暱稱（可選）
            </label>
            <input
              id="name"
              name="name"
              maxLength={60}
              placeholder="例：雅婷"
              className="w-full bg-paper-deep/40 border border-line rounded px-3 py-2 text-sm outline-none focus:border-rouge"
            />
          </div>
          <div>
            <label htmlFor="email" className="text-xs text-ink-soft mb-1 block">
              Email
            </label>
            <input
              id="email"
              type="email"
              name="email"
              required
              autoComplete="email"
              className="w-full bg-paper-deep/40 border border-line rounded px-3 py-2 text-sm outline-none focus:border-rouge"
            />
          </div>
          <div>
            <label htmlFor="password" className="text-xs text-ink-soft mb-1 block">
              密碼（至少 8 個字元）
            </label>
            <input
              id="password"
              type="password"
              name="password"
              required
              autoComplete="new-password"
              minLength={8}
              className="w-full bg-paper-deep/40 border border-line rounded px-3 py-2 text-sm outline-none focus:border-rouge"
            />
          </div>
          {sp.next && <input type="hidden" name="next" value={sp.next} />}
          <Button type="submit" size="md" className="w-full">
            建立帳號
          </Button>
          <div className="text-center text-xs text-ink-soft pt-2">
            已經有帳號？{" "}
            <Link
              href={`/login${sp.next ? `?next=${encodeURIComponent(sp.next)}` : ""}`}
              className="text-rouge hover:underline"
            >
              登入
            </Link>
          </div>
        </form>

        <div className="mt-6 text-center text-xs text-ink-mute leading-relaxed">
          註冊代表你同意我們的條款。我們不會把 Email 賣給廠商。
          <br />
          想匿名使用？{" "}
          <Link href="/project/create" className="text-rouge hover:underline">
            直接建立婚禮專案
          </Link>
          ，僅靠連結存取。
        </div>
      </div>
    </article>
  );
}
