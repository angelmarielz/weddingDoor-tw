import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { loginAction } from "./actions";

export const metadata = { title: "登入" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; err?: string; ok?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/projects");
  const sp = await searchParams;

  return (
    <article>
      <section className="relative overflow-hidden bg-hero-tint">
        <div className="absolute inset-0 bg-paper-grain opacity-70 pointer-events-none" />
        <div className="relative mx-auto max-w-md px-4 sm:px-6 pt-14 pb-8 text-center flex flex-col items-center">
          <span className="pill pill-rouge mb-5">✦ 登入</span>
          <h1 className="font-serif text-[2rem] sm:text-[2.4rem] leading-[1.15] tracking-tight text-ink mb-3">
            歡迎回到 WeddingDoor
          </h1>
          <p className="text-[15px] text-ink-soft leading-relaxed max-w-sm">
            登入後可以在一個地方看到你所有的婚禮專案。
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-md px-4 sm:px-6 pt-6 pb-12">
        <form action={loginAction} className="card-soft p-6 space-y-4">
          {sp.ok === "registered" && (
            <div className="text-xs text-jade bg-jade-soft border border-jade/30 rounded px-3 py-2">
              註冊成功！請用剛剛的 Email 與密碼登入。
            </div>
          )}
          {sp.err && (
            <div className="text-xs text-rouge bg-rouge-tint border border-rouge-soft rounded px-3 py-2">
              {decodeURIComponent(sp.err)}
            </div>
          )}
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
              autoFocus
              className="w-full bg-paper-deep/40 border border-line rounded px-3 py-2 text-sm outline-none focus:border-rouge"
            />
          </div>
          <div>
            <label htmlFor="password" className="text-xs text-ink-soft mb-1 block">
              密碼
            </label>
            <input
              id="password"
              type="password"
              name="password"
              required
              autoComplete="current-password"
              className="w-full bg-paper-deep/40 border border-line rounded px-3 py-2 text-sm outline-none focus:border-rouge"
            />
          </div>
          {sp.next && <input type="hidden" name="next" value={sp.next} />}
          <Button type="submit" size="md" className="w-full">
            登入
          </Button>
          <div className="text-center text-xs text-ink-soft pt-2">
            還沒有帳號？{" "}
            <Link
              href={`/register${sp.next ? `?next=${encodeURIComponent(sp.next)}` : ""}`}
              className="text-rouge hover:underline"
            >
              立即註冊
            </Link>
          </div>
        </form>

        <p className="mt-6 text-center text-xs text-ink-mute">
          沒有帳號也能用：
          <Link href="/project/create" className="text-rouge hover:underline ml-1">
            匿名建立婚禮專案 →
          </Link>
        </p>
      </div>
    </article>
  );
}
