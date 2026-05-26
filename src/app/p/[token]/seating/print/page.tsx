import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { getOrCreateDefaultChart } from "@/lib/seating";
import { PrintButton, PrintAutoTrigger } from "../../menu/print/print-trigger";
import "./print.css";

export const metadata = {
  title: "桌位列印預覽",
  robots: { index: false, follow: false },
};

type Kind = "table-cards" | "place-cards" | "welcome";

interface PageProps {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ kind?: string; auto?: string }>;
}

const KIND_LABEL: Record<Kind, string> = {
  "table-cards": "桌號卡",
  "place-cards": "座位卡",
  welcome: "迎賓海報",
};

type Chart = Awaited<ReturnType<typeof getOrCreateDefaultChart>>;
type Table = Chart["tables"][number];

export default async function SeatingPrintPage({ params, searchParams }: PageProps) {
  const { token } = await params;
  const { kind: kindRaw, auto } = await searchParams;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const kind: Kind =
    kindRaw === "place-cards" || kindRaw === "welcome"
      ? (kindRaw as Kind)
      : "table-cards";

  const chart = await getOrCreateDefaultChart(project.id);

  const coupleA = project.partnerAName ?? "";
  const coupleB = project.partnerBName ?? "";
  const coupleLabel =
    [coupleA, coupleB].filter(Boolean).join(" & ") || "新人";

  const tables = chart.tables;

  return (
    <>
      {auto === "1" && <PrintAutoTrigger />}

      <div className="seat-print-toolbar no-print bg-paper-deep/60 border-b border-line-soft py-3 px-4 sm:px-6 flex items-center justify-between gap-3 flex-wrap backdrop-blur">
        <div className="flex items-center gap-3 text-sm">
          <a
            href={`/p/${token}/seating`}
            className="group inline-flex items-center gap-1.5 text-ink-soft hover:text-rouge"
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              fill="none"
              className="transition-transform group-hover:-translate-x-0.5"
              aria-hidden
            >
              <path d="M6.5 1.5L3 5l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            回桌位圖
          </a>
          <span className="text-ink-mute">·</span>
          <span className="text-ink-soft">
            {KIND_LABEL[kind]}・{tables.length} 桌
          </span>
        </div>
        <div className="flex gap-2 items-center">
          {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
            <a
              key={k}
              href={`/p/${token}/seating/print?kind=${k}`}
              className={`text-xs px-2.5 py-1.5 rounded-md border ${
                k === kind
                  ? "bg-rouge text-white border-rouge"
                  : "bg-white text-ink-soft border-line hover:border-rouge hover:text-rouge"
              }`}
            >
              {KIND_LABEL[k]}
            </a>
          ))}
          <PrintButton />
        </div>
      </div>

      <main className="seat-print-host">
        {kind === "table-cards" && (
          <TableCardsPrint coupleLabel={coupleLabel} tables={tables} />
        )}
        {kind === "place-cards" && (
          <PlaceCardsPrint tables={tables} />
        )}
        {kind === "welcome" && (
          <WelcomePrint coupleLabel={coupleLabel} tables={tables} />
        )}
      </main>
    </>
  );
}

/* ===================== 桌號卡 ===================== */

function TableCardsPrint({
  coupleLabel,
  tables,
}: {
  coupleLabel: string;
  tables: Table[];
}) {
  if (tables.length === 0) {
    return <EmptyState message="還沒有任何桌子。請回到桌位圖新增桌次。" />;
  }
  return (
    <>
      {tables.map((t) => {
        const guests = t.seats
          .map((s) => s.guest?.name)
          .filter((n): n is string => !!n);
        const isHead = t.shape === "HEAD";
        return (
          <section key={t.id} className="seat-tc-page">
            <div className="seat-tc-couple">{coupleLabel}</div>

            <div className="seat-tc-number">
              <p className="seat-tc-eyebrow">
                {isHead ? "Head Table" : "Table"}
              </p>
              {isHead ? (
                <div className="seat-tc-label">主桌</div>
              ) : (
                <>
                  <div className="seat-tc-big">
                    {extractNumber(t.label) ?? t.label}
                  </div>
                  <div className="seat-tc-label">{t.label}</div>
                </>
              )}
            </div>

            <div className="seat-tc-divider">
              <span /><span className="d" /><span />
            </div>

            <div className="seat-tc-guests">
              {guests.length === 0 ? (
                <p className="text-center text-ink-mute italic">
                  尚未安排賓客
                </p>
              ) : (
                <ul className="seat-tc-guest-list">
                  {guests.map((g, i) => (
                    <li key={i}>{g}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="seat-tc-footer">
              {t.capacity} 個座位 ・ {guests.length} 位已安排
            </div>
          </section>
        );
      })}
    </>
  );
}

function extractNumber(label: string): string | null {
  const m = label.match(/(\d+)/);
  return m ? m[1] : null;
}

/* ===================== 座位卡 ===================== */

function PlaceCardsPrint({ tables }: { tables: Table[] }) {
  const cards: { name: string; table: string }[] = [];
  for (const t of tables) {
    for (const s of t.seats) {
      if (s.guest) {
        cards.push({ name: s.guest.name, table: t.label });
      }
    }
  }

  if (cards.length === 0) {
    return (
      <EmptyState message="目前還沒有任何賓客被安排座位。請回到桌位圖把賓客指派到桌次。" />
    );
  }

  const pages: typeof cards[] = [];
  for (let i = 0; i < cards.length; i += 8) {
    pages.push(cards.slice(i, i + 8));
  }

  return (
    <>
      {pages.map((pageCards, pi) => (
        <section key={pi} className="seat-pc-page">
          {Array.from({ length: 8 }).map((_, i) => {
            const c = pageCards[i];
            return (
              <div key={i} className="seat-pc">
                {c ? (
                  <>
                    <div className="seat-pc__heart" aria-hidden>
                      ❤
                    </div>
                    <p className="seat-pc__name">{c.name}</p>
                    <p className="seat-pc__table">
                      Your Seat
                      <strong>{c.table}</strong>
                    </p>
                  </>
                ) : (
                  <div className="text-ink-mute text-xs italic">空白卡</div>
                )}
              </div>
            );
          })}
        </section>
      ))}
    </>
  );
}

/* ===================== 迎賓海報 ===================== */

function WelcomePrint({
  coupleLabel,
  tables,
}: {
  coupleLabel: string;
  tables: Table[];
}) {
  const entries: { name: string; table: string }[] = [];
  for (const t of tables) {
    for (const s of t.seats) {
      if (s.guest) {
        entries.push({ name: s.guest.name, table: t.label });
      }
    }
  }
  entries.sort((a, b) => a.name.localeCompare(b.name, "zh-Hant"));

  return (
    <section className="seat-welcome-page">
      <header className="seat-welcome-header">
        <div className="seat-welcome-crest">囍</div>
        <p className="seat-welcome-eyebrow">Welcome · 入席指引</p>
        <h1 className="seat-welcome-couple">{coupleLabel}</h1>
      </header>

      {entries.length === 0 ? (
        <p className="seat-welcome-empty">
          目前還沒有任何賓客被安排座位。
        </p>
      ) : (
        <ul className="seat-welcome-list">
          {entries.map((e, i) => (
            <li key={i}>
              <span className="nm">{e.name}</span>
              <span className="tb">{e.table}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl border border-line p-10 text-center">
      <p className="text-ink-soft">{message}</p>
    </div>
  );
}
