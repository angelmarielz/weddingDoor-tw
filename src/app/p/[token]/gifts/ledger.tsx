"use client";

import { useMemo, useState, useTransition } from "react";
import type { Gift, PartnerSide } from "@prisma/client";
import { cn, formatTWD, formatDateTW } from "@/lib/utils";
import { checkLuckyAmount } from "@/lib/gifts";
import { addGiftAction, deleteGiftAction } from "./actions";

type GuestOption = {
  id: string;
  name: string;
  side: PartnerSide;
  giftReceived: number | null;
};

type GiftWithGuest = Gift & {
  guest: { id: string; name: string; side: PartnerSide } | null;
};

const ROLE_PRESETS = [
  "媒人",
  "主婚人",
  "介紹人",
  "伴娘",
  "伴郎",
  "新祕",
  "攝影師",
  "錄影師",
  "禮車司機",
  "會館工作人員",
  "拜禮花童",
  "其他",
];

const EVENT_LABEL = {
  ENGAGEMENT: "訂婚",
  WEDDING: "結婚",
  TEA: "茶會",
  RETURN: "歸寧",
  PROPOSAL: "提親",
  REHEARSAL: "彩排",
  OTHER: "其他",
} as const;

export function GiftLedger({
  token,
  incoming,
  outgoing,
  guests,
}: {
  token: string;
  incoming: GiftWithGuest[];
  outgoing: GiftWithGuest[];
  guests: GuestOption[];
}) {
  const [tab, setTab] = useState<"in" | "out">("in");

  return (
    <div className="space-y-6">
      <div className="card-soft p-1.5 inline-flex gap-1">
        <TabButton active={tab === "in"} onClick={() => setTab("in")}>
          收禮金 ({incoming.length})
        </TabButton>
        <TabButton active={tab === "out"} onClick={() => setTab("out")}>
          包紅包出去 ({outgoing.length})
        </TabButton>
      </div>

      {tab === "in" ? (
        <IncomingPanel token={token} gifts={incoming} guests={guests} />
      ) : (
        <OutgoingPanel token={token} gifts={outgoing} />
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "px-4 py-2 rounded-md text-sm font-medium transition-colors",
        active
          ? "bg-rouge text-white"
          : "text-ink-soft hover:text-ink hover:bg-paper-deep",
      )}
    >
      {children}
    </button>
  );
}

/* ============================================================ Incoming */

function IncomingPanel({
  token,
  gifts,
  guests,
}: {
  token: string;
  gifts: GiftWithGuest[];
  guests: GuestOption[];
}) {
  return (
    <div className="space-y-4">
      <div className="card-soft overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-paper-deep/40 text-left text-xs text-ink-soft uppercase tracking-wider">
            <tr>
              <th className="px-4 py-2.5 font-medium">日期</th>
              <th className="px-4 py-2.5 font-medium">賓客</th>
              <th className="px-4 py-2.5 font-medium">場次</th>
              <th className="px-4 py-2.5 font-medium text-right">金額</th>
              <th className="px-4 py-2.5 font-medium">備註</th>
              <th className="px-4 py-2.5 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {gifts.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-ink-soft text-xs"
                >
                  還沒有禮金紀錄。婚禮當天可以直接在禮金桌即時輸入。
                </td>
              </tr>
            )}
            {gifts.map((g) => (
              <GiftRow key={g.id} token={token} gift={g} />
            ))}
            <QuickAddIncomingRow token={token} guests={guests} />
          </tbody>
        </table>
      </div>
    </div>
  );
}

function QuickAddIncomingRow({
  token,
  guests,
}: {
  token: string;
  guests: GuestOption[];
}) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [amount, setAmount] = useState("");
  const amountRef = useMemo(() => ({ current: null as HTMLInputElement | null }), []);
  const luck = useMemo(() => {
    const n = Number(amount);
    if (!Number.isFinite(n) || n <= 0) return { lucky: true } as { lucky: boolean; reason?: string };
    return checkLuckyAmount(n);
  }, [amount]);

  if (!open) {
    return (
      <tr className="hover:bg-rouge-tint/30 transition-colors">
        <td colSpan={6} className="px-4 py-2.5">
          <button
            type="button"
            onClick={() => {
              setOpen(true);
              setTimeout(() => amountRef.current?.focus(), 0);
            }}
            className="w-full flex items-center gap-2 text-xs text-ink-mute hover:text-rouge transition-colors group/add"
          >
            <span className="w-5 h-5 rounded-full border-2 border-dashed border-line group-hover/add:border-rouge flex items-center justify-center text-rouge">
              +
            </span>
            <span>紀錄一筆禮金</span>
          </button>
        </td>
      </tr>
    );
  }

  return (
    <tr className="bg-rouge-tint/30">
      <td colSpan={6} className="px-4 py-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fd = new FormData(form);
            fd.set("direction", "IN");
            if (!String(fd.get("amount") ?? "").trim()) {
              setOpen(false);
              return;
            }
            start(async () => {
              await addGiftAction(token, fd);
              form.reset();
              setAmount("");
              amountRef.current?.focus();
            });
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              setOpen(false);
            }
          }}
          className="grid grid-cols-12 gap-2 items-center"
        >
          <input
            name="receivedAt"
            type="date"
            className="col-span-6 sm:col-span-2 bg-white border border-line rounded px-2 py-1.5 text-xs outline-none focus:border-rouge"
            title="收到日期"
          />
          <select
            name="guestId"
            defaultValue=""
            className="col-span-6 sm:col-span-3 bg-white border border-line rounded px-2 py-1.5 text-sm outline-none focus:border-rouge"
            title="賓客"
          >
            <option value="">— 不對應名單 —</option>
            {guests.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}（
                {g.side === "BRIDE" ? "女方" : g.side === "GROOM" ? "男方" : "共同"}
                ）
              </option>
            ))}
          </select>
          <select
            name="eventType"
            defaultValue="WEDDING"
            className="col-span-4 sm:col-span-2 bg-white border border-line rounded px-2 py-1.5 text-sm outline-none focus:border-rouge"
            title="場次"
          >
            <option value="WEDDING">結婚</option>
            <option value="ENGAGEMENT">訂婚</option>
            <option value="TEA">茶會</option>
            <option value="RETURN">歸寧</option>
            <option value="OTHER">其他</option>
          </select>
          <input
            ref={(el) => {
              amountRef.current = el;
            }}
            name="amount"
            type="number"
            min={0}
            step={100}
            required
            placeholder="金額"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="col-span-4 sm:col-span-2 bg-white border border-line rounded px-2 py-1.5 text-sm tabular-nums text-right outline-none focus:border-rouge"
          />
          <input
            name="note"
            placeholder="備註（可選）"
            className="col-span-4 sm:col-span-3 bg-white border border-line rounded px-2 py-1.5 text-xs outline-none focus:border-rouge"
          />
          <div className="col-span-12 flex items-center gap-3 justify-end pt-1">
            {!luck.lucky && luck.reason && (
              <span className="text-xs text-gold mr-auto flex items-center gap-1">
                <span>⚠</span> {luck.reason}（仍可儲存）
              </span>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs text-ink-soft hover:text-rouge"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={pending}
              className="text-xs text-rouge hover:underline disabled:opacity-50"
            >
              {pending ? "儲存中…" : "紀錄禮金（Enter）"}
            </button>
          </div>
        </form>
      </td>
    </tr>
  );
}

function AddIncomingForm({
  token: _t,
  guests: _g,
  onDone: _o,
}: {
  token: string;
  guests: GuestOption[];
  onDone: () => void;
}) {
  // deprecated — replaced by QuickAddIncomingRow inline editor
  void _t; void _g; void _o;
  return null;
}

function GiftRow({ token, gift }: { token: string; gift: GiftWithGuest }) {
  const [pending, start] = useTransition();
  function remove() {
    if (!confirm(`刪除這筆 ${formatTWD(gift.amount)} 的紀錄？`)) return;
    start(async () => {
      await deleteGiftAction(token, gift.id);
    });
  }
  return (
    <tr className={cn(pending && "opacity-60")}>
      <td className="px-4 py-2.5 text-xs text-ink-soft whitespace-nowrap">
        {gift.receivedAt
          ? formatDateTW(gift.receivedAt)
          : "—"}
      </td>
      <td className="px-4 py-2.5">
        {gift.guest ? (
          <div>
            <div className="font-medium">{gift.guest.name}</div>
            <div className="text-xs text-ink-soft">
              {gift.guest.side === "BRIDE" ? "女方" : gift.guest.side === "GROOM" ? "男方" : "共同"}
            </div>
          </div>
        ) : (
          <span className="text-ink-soft text-xs">未對應</span>
        )}
      </td>
      <td className="px-4 py-2.5 text-xs">
        {gift.eventType ? (
          <span className="pill pill-muted">
            {EVENT_LABEL[gift.eventType]}
          </span>
        ) : (
          <span className="text-ink-soft">—</span>
        )}
      </td>
      <td className="px-4 py-2.5 text-right tabular-nums font-semibold">
        {formatTWD(gift.amount)}
      </td>
      <td className="px-4 py-2.5 text-xs text-ink-soft max-w-[14rem] truncate">
        {gift.note ?? ""}
      </td>
      <td className="px-4 py-2.5 text-right">
        <button
          type="button"
          onClick={remove}
          className="text-xs text-ink-mute hover:text-rouge"
          aria-label="刪除"
        >
          ✕
        </button>
      </td>
    </tr>
  );
}

/* ============================================================ Outgoing */

function OutgoingPanel({
  token,
  gifts,
}: {
  token: string;
  gifts: GiftWithGuest[];
}) {
  return (
    <div className="space-y-4">
      <div className="card-soft overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-paper-deep/40 text-left text-xs text-ink-soft uppercase tracking-wider">
            <tr>
              <th className="px-4 py-2.5 font-medium">對象</th>
              <th className="px-4 py-2.5 font-medium">角色</th>
              <th className="px-4 py-2.5 font-medium">場次</th>
              <th className="px-4 py-2.5 font-medium text-right">金額</th>
              <th className="px-4 py-2.5 font-medium">備註</th>
              <th className="px-4 py-2.5 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {gifts.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-ink-soft text-xs"
                >
                  還沒有紀錄。建議至少把媒人、伴娘伴郎、新祕、攝影的紅包預估金額。
                </td>
              </tr>
            )}
            {gifts.map((g) => (
              <OutgoingRow key={g.id} token={token} gift={g} />
            ))}
            <QuickAddOutgoingRow token={token} />
          </tbody>
        </table>
      </div>
    </div>
  );
}

function QuickAddOutgoingRow({ token }: { token: string }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [amount, setAmount] = useState("");
  const nameRef = useMemo(() => ({ current: null as HTMLInputElement | null }), []);
  const luck = useMemo(() => {
    const n = Number(amount);
    if (!Number.isFinite(n) || n <= 0) return { lucky: true } as { lucky: boolean; reason?: string };
    return checkLuckyAmount(n);
  }, [amount]);

  if (!open) {
    return (
      <tr className="hover:bg-plum-soft/20 transition-colors">
        <td colSpan={6} className="px-4 py-2.5">
          <button
            type="button"
            onClick={() => {
              setOpen(true);
              setTimeout(() => nameRef.current?.focus(), 0);
            }}
            className="w-full flex items-center gap-2 text-xs text-ink-mute hover:text-plum-deep transition-colors group/add"
          >
            <span className="w-5 h-5 rounded-full border-2 border-dashed border-line group-hover/add:border-plum flex items-center justify-center text-plum-deep">
              +
            </span>
            <span>紀錄一份要包出去的紅包</span>
          </button>
        </td>
      </tr>
    );
  }

  return (
    <tr className="bg-plum-soft/30">
      <td colSpan={6} className="px-4 py-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fd = new FormData(form);
            fd.set("direction", "OUT");
            if (!String(fd.get("recipientName") ?? "").trim()) {
              setOpen(false);
              return;
            }
            start(async () => {
              await addGiftAction(token, fd);
              form.reset();
              setAmount("");
              nameRef.current?.focus();
            });
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              setOpen(false);
            }
          }}
          className="grid grid-cols-12 gap-2 items-center"
        >
          <input
            ref={(el) => {
              nameRef.current = el;
            }}
            name="recipientName"
            placeholder="對象姓名"
            required
            className="col-span-6 sm:col-span-3 bg-white border border-line rounded px-2 py-1.5 text-sm outline-none focus:border-plum"
          />
          <select
            name="recipientRole"
            defaultValue="伴娘"
            className="col-span-6 sm:col-span-2 bg-white border border-line rounded px-2 py-1.5 text-sm outline-none focus:border-plum"
            title="角色"
          >
            {ROLE_PRESETS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <select
            name="eventType"
            defaultValue="WEDDING"
            className="col-span-4 sm:col-span-2 bg-white border border-line rounded px-2 py-1.5 text-sm outline-none focus:border-plum"
            title="場次"
          >
            <option value="WEDDING">結婚</option>
            <option value="ENGAGEMENT">訂婚</option>
            <option value="TEA">茶會</option>
            <option value="OTHER">其他</option>
          </select>
          <input
            name="amount"
            type="number"
            min={0}
            step={100}
            required
            placeholder="金額"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="col-span-4 sm:col-span-2 bg-white border border-line rounded px-2 py-1.5 text-sm tabular-nums text-right outline-none focus:border-plum"
          />
          <input
            name="note"
            placeholder="備註"
            className="col-span-4 sm:col-span-3 bg-white border border-line rounded px-2 py-1.5 text-xs outline-none focus:border-plum"
          />
          <div className="col-span-12 flex items-center gap-3 justify-end pt-1">
            {!luck.lucky && luck.reason && (
              <span className="text-xs text-gold mr-auto flex items-center gap-1">
                <span>⚠</span> {luck.reason}（仍可儲存）
              </span>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs text-ink-soft hover:text-plum-deep"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={pending}
              className="text-xs text-plum-deep hover:underline disabled:opacity-50"
            >
              {pending ? "儲存中…" : "紀錄紅包（Enter）"}
            </button>
          </div>
        </form>
      </td>
    </tr>
  );
}

function AddOutgoingForm({
  token: _t,
  onDone: _o,
}: {
  token: string;
  onDone: () => void;
}) {
  // deprecated — replaced by QuickAddOutgoingRow inline editor
  void _t; void _o;
  return null;
}

function OutgoingRow({
  token,
  gift,
}: {
  token: string;
  gift: GiftWithGuest;
}) {
  const [pending, start] = useTransition();
  function remove() {
    if (!confirm(`刪除這筆 ${formatTWD(gift.amount)} 的紀錄？`)) return;
    start(async () => {
      await deleteGiftAction(token, gift.id);
    });
  }
  return (
    <tr className={cn(pending && "opacity-60")}>
      <td className="px-4 py-2.5 font-medium">{gift.recipientName ?? "—"}</td>
      <td className="px-4 py-2.5">
        {gift.recipientRole && (
          <span className="pill pill-plum">{gift.recipientRole}</span>
        )}
      </td>
      <td className="px-4 py-2.5 text-xs">
        {gift.eventType ? (
          <span className="pill pill-muted">{EVENT_LABEL[gift.eventType]}</span>
        ) : (
          <span className="text-ink-soft">—</span>
        )}
      </td>
      <td className="px-4 py-2.5 text-right tabular-nums font-semibold text-plum-deep">
        {formatTWD(gift.amount)}
      </td>
      <td className="px-4 py-2.5 text-xs text-ink-soft max-w-[14rem] truncate">
        {gift.note ?? ""}
      </td>
      <td className="px-4 py-2.5 text-right">
        <button
          type="button"
          onClick={remove}
          className="text-xs text-ink-mute hover:text-rouge"
          aria-label="刪除"
        >
          ✕
        </button>
      </td>
    </tr>
  );
}
