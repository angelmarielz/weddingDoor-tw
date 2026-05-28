"use client";

import { useState } from "react";

import { type GiftWithGuest, type GuestOption } from "./gifts-types";

import { IncomingPanel } from "./incoming-panel";

import { OutgoingPanel } from "./outgoing-panel";

import { TabButton } from "./tab-button";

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
