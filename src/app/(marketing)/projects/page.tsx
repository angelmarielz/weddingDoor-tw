import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { claimProjectAction } from "./actions";

export const metadata = { title: "我的婚禮專案" };

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ err?: string; ok?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/projects");
  const sp = await searchParams;

  const projects = await prisma.project.findMany({
    where: { ownerId: user.id },
    orderBy: { updatedAt: "desc" },
    include: {
      events: {
        where: { type: "WEDDING" },
        select: { date: true, venueName: true },
      },
      _count: {
        select: {
          guests: true,
          checklist: true,
        },
      },
    },
  });

  return (
    <article>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-tint">
        <div className="absolute inset-0 bg-paper-grain opacity-70 pointer-events-none" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 py-14 sm:py-16 text-center flex flex-col items-center">
          <span className="pill pill-rouge mb-4">✦ 我的婚禮專案</span>
          <h1 className="font-serif text-[2rem] sm:text-[2.4rem] leading-[1.15] tracking-tight text-ink mb-2">
            {user.name ? `${user.name} 的婚禮專案` : "你的婚禮專案"}
          </h1>
          <p className="text-[15px] text-ink-soft leading-relaxed max-w-xl">
            登入後所建立的專案會自動跟你的帳號連結。也可以把已存在的匿名專案用編輯連結認領回帳號。
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 space-y-10">
        {/* Flash messages */}
        {sp.ok === "claimed" && (
          <div className="text-sm text-jade bg-jade-soft border border-jade/30 rounded px-3 py-2">
            專案已成功認領到你的帳號 ✦
          </div>
        )}
        {sp.err && (
          <div className="text-sm text-rouge bg-rouge-tint border border-rouge-soft rounded px-3 py-2">
            {decodeURIComponent(sp.err)}
          </div>
        )}

        {/* Project grid */}
        {projects.length === 0 ? (
          <div className="card-soft p-10 text-center">
            <div className="font-serif text-xl mb-2">還沒有任何婚禮專案</div>
            <p className="text-sm text-ink-soft mb-5 max-w-md mx-auto">
              建立你的第一個婚禮專案。免費、不收訂金、隨時可以刪除。
            </p>
            <Button href="/project/wizard" size="md">
              開始性格測驗
            </Button>
            <a
              href="/project/create"
              className="block text-xs text-ink-soft hover:text-rouge mt-3"
            >
              或直接建立空白專案 →
            </a>
          </div>
        ) : (
          <section>
            <div className="flex items-end justify-between mb-4">
              <h2 className="font-serif text-xl">
                {projects.length} 個婚禮專案
              </h2>
              <Button href="/project/wizard" size="sm" variant="outline">
                + 新增專案
              </Button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {projects.map((p) => {
                const couple =
                  [p.partnerAName, p.partnerBName].filter(Boolean).join(" & ") ||
                  "未命名婚禮";
                const weddingDate = p.events[0]?.date ?? null;
                return (
                  <Link
                    key={p.id}
                    href={`/p/${p.editToken}`}
                    className="card-soft p-5 hover:border-rouge transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)] group"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="font-serif text-lg leading-tight group-hover:text-rouge transition-colors">
                        {couple}
                      </div>
                      <span className="text-rouge text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                        →
                      </span>
                    </div>
                    <div className="text-xs text-ink-soft mb-3 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      {weddingDate && (
                        <span>
                          結婚{" "}
                          {weddingDate.toLocaleDateString("zh-TW", {
                            year: "numeric",
                            month: "2-digit",
                            day: "2-digit",
                          })}
                        </span>
                      )}
                      {p.events[0]?.venueName && (
                        <span>・ {p.events[0].venueName}</span>
                      )}
                      {!weddingDate && !p.events[0]?.venueName && (
                        <span className="text-ink-mute italic">
                          未設定日期 / 場地
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2 flex-wrap text-[11px]">
                      <span className="px-2 py-0.5 rounded-full bg-rouge-tint text-rouge-deep">
                        賓客 {p._count.guests}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-jade-soft text-jade">
                        待辦 {p._count.checklist}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-paper-deep text-ink-soft tabular-nums">
                        更新 {p.updatedAt.toLocaleDateString("zh-TW")}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Claim by token */}
        <section className="card-soft p-6">
          <h2 className="font-serif text-lg mb-2">把現有專案認領到帳號</h2>
          <p className="text-xs text-ink-soft mb-4 leading-relaxed">
            如果你之前用「免註冊」方式建立過婚禮專案，可以把該專案的**編輯連結**或**編輯 token**
            貼到下面，認領回這個帳號。認領後，這個專案也會出現在上面的清單裡。
          </p>
          <form action={claimProjectAction} className="flex flex-wrap gap-2 items-center">
            <input
              name="token"
              required
              placeholder="貼上編輯連結或 token"
              className="flex-1 min-w-[14rem] bg-paper-deep/40 border border-line rounded px-3 py-2 text-sm outline-none focus:border-rouge"
            />
            <Button type="submit" size="sm">
              認領
            </Button>
          </form>
        </section>

        {/* Account footer */}
        <section className="text-center text-xs text-ink-mute pt-4 border-t border-line-soft">
          目前登入：<span className="text-ink-soft">{user.email}</span>
          <span className="mx-2 text-ink-mute">・</span>
          <form action="/api/auth/logout" method="POST" className="inline">
            <button
              type="submit"
              className="text-rouge hover:underline cursor-pointer"
            >
              登出
            </button>
          </form>
        </section>
      </div>
    </article>
  );
}
