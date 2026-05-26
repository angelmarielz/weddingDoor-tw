"use client";

import { useMemo, useState, useTransition } from "react";
import type { Gift, PartnerSide } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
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
  const [adding, setAdding] = useState(false);

  return (
    <div className="space-y-4">
      {!adding && (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="w-full card-soft p-4 text-sm text-rouge hover:bg-rouge-tint/40 transition-colors"
        >
          + 紀錄一筆禮金
        </button>
      )}

      {adding && (
        <AddIncomingForm
          token={token}
          guests={guests}
          onDone={() => setAdding(false)}
        />
      )}

      {gifts.length === 0 ? (
        <div className="card-soft text-center py-12 text-ink-soft">
          還沒有禮金紀錄。婚禮當天禮金桌即時輸入，回家就有完整對帳表。
        </div>
      ) : (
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
              {gifts.map((g) => (
                <GiftRow key={g.id} token={token} gift={g} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AddIncomingForm({
  token,
  guests,
  onDone,
}: {
  token: string;
  guests: GuestOption[];
  onDone: () => void;
}) {
  const [pending, start] = useTransition();
  const [amount, setAmount] = useState("");
  const luck = useMemo(() => {
    const n = Number(amount);
    if (!Number.isFinite(n) || n <= 0) return { lucky: true };
    return checkLuckyAmount(n);
  }, [amount]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        fd.set("direction", "IN");
        start(async () => {
          await addGiftAction(token, fd);
          form.reset();
          setAmount("");
          onDone();
        });
      }}
      className="card-soft p-5 space-y-4"
    >
      <h3 className="font-semibold">紀錄一筆禮金</h3>

      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <Label htmlFor="g-in-guest">賓客（可從名單選或留空）</Label>
          <Select id="g-in-guest" name="guestId" defaultValue="">
            <option value="">— 不對應名單 —</option>
            {guests.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.side === "BRIDE" ? "女方" : g.side === "GROOM" ? "男方" : "共同"})
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="g-in-event">場次</Label>
          <Select id="g-in-event" name="eventType" defaultValue="WEDDING">
            <option value="WEDDING">結婚</option>
            <option value="ENGAGEMENT">訂婚</option>
            <option value="TEA">茶會</option>
            <option value="RETURN">歸寧</option>
            <option value="OTHER">其他</option>
          </Select>
        </div>
        <div>
          <Label htmlFor="g-in-amount">金額 (TWD)</Label>
          <Input
            id="g-in-amount"
            name="amount"
            type="number"
            min={0}
            step={100}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
          {!luck.lucky && luck.reason && (
            <div className="mt-1.5 text-xs text-gold flex items-center gap-1">
              <span>⚠</span> {luck.reason}（仍可儲存）
            </div>
          )}
        </div>
        <div>
          <Label htmlFor="g-in-date">收到日期</Label>
          <Input id="g-in-date" name="receivedAt" type="date" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="g-in-note">備註</Label>
          <Input id="g-in-note" name="note" placeholder="例：紅包袋上有附小卡" />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onDone}>
          取消
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "儲存中…" : "紀錄禮金"}
        </Button>
      </div>
    </form>
  );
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
  const [adding, setAdding] = useState(false);

  return (
    <div className="space-y-4">
      {!adding && (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="w-full card-soft p-4 text-sm text-plum-deep hover:bg-plum-soft/30 transition-colors"
        >
          + 紀錄一份要包出去的紅包
        </button>
      )}

      {adding && (
        <AddOutgoingForm token={token} onDone={() => setAdding(false)} />
      )}

      {gifts.length === 0 ? (
        <div className="card-soft text-center py-12 text-ink-soft">
          還沒有紀錄。建議至少把媒人、伴娘伴郎、新祕、攝影的紅包先預估金額。
        </div>
      ) : (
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
              {gifts.map((g) => (
                <OutgoingRow key={g.id} token={token} gift={g} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AddOutgoingForm({
  token,
  onDone,
}: {
  token: string;
  onDone: () => void;
}) {
  const [pending, start] = useTransition();
  const [amount, setAmount] = useState("");
  const luck = useMemo(() => {
    const n = Number(amount);
    if (!Number.isFinite(n) || n <= 0) return { lucky: true };
    return checkLuckyAmount(n);
  }, [amount]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        fd.set("direction", "OUT");
        start(async () => {
          await addGiftAction(token, fd);
          form.reset();
          setAmount("");
          onDone();
        });
      }}
      className="card-soft p-5 space-y-4"
    >
      <h3 className="font-semibold">紀錄一份要包出去的紅包</h3>

      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <Label htmlFor="g-out-name">對象姓名</Label>
          <Input
            id="g-out-name"
            name="recipientName"
            placeholder="例：王阿姨"
            required
          />
        </div>
        <div>
          <Label htmlFor="g-out-role">角色</Label>
          <Select id="g-out-role" name="recipientRole" defaultValue="伴娘">
            {ROLE_PRESETS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="g-out-event">場次</Label>
          <Select id="g-out-event" name="eventType" defaultValue="WEDDING">
            <option value="WEDDING">結婚</option>
            <option value="ENGAGEMENT">訂婚</option>
            <option value="TEA">茶會</option>
            <option value="OTHER">其他</option>
          </Select>
        </div>
        <div>
          <Label htmlFor="g-out-amount">金額 (TWD)</Label>
          <Input
            id="g-out-amount"
            name="amount"
            type="number"
            min={0}
            step={100}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
          {!luck.lucky && luck.reason && (
            <div className="mt-1.5 text-xs text-gold flex items-center gap-1">
              <span>⚠</span> {luck.reason}（仍可儲存）
            </div>
          )}
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="g-out-note">備註</Label>
          <Input id="g-out-note" name="note" />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onDone}>
          取消
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "儲存中…" : "紀錄紅包"}
        </Button>
      </div>
    </form>
  );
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
