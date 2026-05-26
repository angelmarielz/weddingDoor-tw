import { listGuests, listFamilies, summarizeGuests } from "@/lib/guests";
import { findProjectByEditToken } from "@/lib/project";
import { notFound } from "next/navigation";
import { formatTWD } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { AddGuestForm } from "./add-guest-form";
import { AddFamilyForm } from "./add-family-form";
import { GuestRow } from "./guest-row";
import { QuickAddGuestRow } from "./quick-add-guest-row";
import { CsvButtons } from "./csv-buttons";
import {
  SIDE_LABEL,
  DIETARY_LABEL,
  RSVP_LABEL,
} from "./labels";

export const metadata = { title: "賓客名單" };

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function GuestsPage({ params }: PageProps) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const [guests, families, stats] = await Promise.all([
    listGuests(project.id),
    listFamilies(project.id),
    summarizeGuests(project.id),
  ]);

  return (
    <div className="space-y-8">
      <header className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="text-rouge text-xs tracking-widest mb-2">賓客名單</p>
          <h1 className="font-serif text-3xl mb-2">{stats.total} 位賓客</h1>
          <p className="text-ink-soft text-sm">
            出席結婚 {stats.byWedding.YES} ・ 出席訂婚 {stats.byEngagement.YES} ・
            兒童 {stats.childCount} ・ 預估禮金 {formatTWD(stats.giftExpectedTotal)} ／
            實收 {formatTWD(stats.giftReceivedTotal)}
          </p>
        </div>
        <CsvButtons token={token} />
      </header>

      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-4">
          <div className="text-xs text-ink-soft mb-2">結婚出席狀態</div>
          <ul className="text-sm space-y-0.5">
            {(["YES", "NO", "MAYBE", "PENDING"] as const).map((k) => (
              <li key={k} className="flex justify-between">
                <span>{RSVP_LABEL[k]}</span>
                <span className="tabular-nums font-medium">
                  {stats.byWedding[k]}
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-ink-soft mb-2">訂婚出席狀態</div>
          <ul className="text-sm space-y-0.5">
            {(["YES", "NO", "MAYBE", "PENDING"] as const).map((k) => (
              <li key={k} className="flex justify-between">
                <span>{RSVP_LABEL[k]}</span>
                <span className="tabular-nums font-medium">
                  {stats.byEngagement[k]}
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-ink-soft mb-2">飲食需求</div>
          <ul className="text-sm space-y-0.5">
            {(Object.keys(stats.byDietary) as Array<keyof typeof DIETARY_LABEL>)
              .filter((k) => stats.byDietary[k] > 0)
              .map((k) => (
                <li key={k} className="flex justify-between">
                  <span>{DIETARY_LABEL[k]}</span>
                  <span className="tabular-nums font-medium">
                    {stats.byDietary[k]}
                  </span>
                </li>
              ))}
            {Object.values(stats.byDietary).every((n) => n === 0) && (
              <li className="text-ink-soft">尚未統計</li>
            )}
          </ul>
        </Card>
        <Card className="p-4">
          <div className="text-xs text-ink-soft mb-2">家族</div>
          <div className="text-sm space-y-0.5">
            {families.length === 0 ? (
              <p className="text-ink-soft">尚未建立任何家族</p>
            ) : (
              <ul className="space-y-0.5">
                {families.slice(0, 5).map((f) => (
                  <li key={f.id} className="flex justify-between">
                    <span>
                      <span className="text-xs text-ink-soft mr-1">
                        [{SIDE_LABEL[f.side]}]
                      </span>
                      {f.name}
                    </span>
                    <span className="tabular-nums text-ink-soft">
                      {f._count.guests}
                    </span>
                  </li>
                ))}
                {families.length > 5 && (
                  <li className="text-ink-soft text-xs">
                    …還有 {families.length - 5} 個家族
                  </li>
                )}
              </ul>
            )}
          </div>
        </Card>
      </section>

      {/* Add forms */}
      <section className="grid lg:grid-cols-2 gap-4">
        <AddFamilyForm token={token} />
        <AddGuestForm token={token} families={families} />
      </section>

      {/* Table */}
      <section>
        <h2 className="font-serif text-xl mb-4">名單</h2>
        <div className="overflow-x-auto card-soft">
          <table className="min-w-full text-sm">
            <thead className="bg-paper-deep/50 text-left">
              <tr>
                <th className="px-3 py-2 font-medium">姓名</th>
                <th className="px-3 py-2 font-medium">立場 / 家族</th>
                <th className="px-3 py-2 font-medium">訂</th>
                <th className="px-3 py-2 font-medium">結</th>
                <th className="px-3 py-2 font-medium">飲食</th>
                <th className="px-3 py-2 font-medium">伴 / 童</th>
                <th className="px-3 py-2 font-medium text-right">預估 / 實收</th>
                <th className="px-3 py-2 font-medium w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {guests.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-3 py-8 text-center text-ink-soft text-xs"
                  >
                    還沒有任何賓客。按下面那條「+ 新增賓客」開始建立名單。
                  </td>
                </tr>
              )}
              {guests.map((g) => (
                <GuestRow
                  key={g.id}
                  token={token}
                  guest={g}
                  families={families}
                />
              ))}
              <QuickAddGuestRow token={token} families={families} cols={8} />
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
