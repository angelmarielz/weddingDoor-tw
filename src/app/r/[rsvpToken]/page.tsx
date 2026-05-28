import { notFound } from "next/navigation";
import { findGuestByRsvpToken } from "@/lib/rsvp";
import { formatDateTW } from "@/lib/utils";
import { RsvpForm } from "./rsvp-form";
import { ElderModeToggle } from "@/components/website/elder-mode-toggle";
import { getElderMode } from "@/lib/elder-mode";

interface PageProps {
  params: Promise<{ rsvpToken: string }>;
}

export const metadata = {
  title: "線上回函",
  robots: { index: false, follow: false },
};

export default async function RsvpPage({ params }: PageProps) {
  const { rsvpToken } = await params;
  const elderMode = await getElderMode();
  const guest = await findGuestByRsvpToken(rsvpToken);
  if (!guest) notFound();

  const project = guest.project;
  const coupleLabel =
    [project.partnerAName, project.partnerBName].filter(Boolean).join(" & ") ||
    "新人";

  const eventByType = Object.fromEntries(
    project.events.map((e) => [e.type, e]),
  );

  const submitted = !!guest.rsvpAt;

  return (
    <main
      data-elder={elderMode ? "true" : undefined}
      className="min-h-screen bg-paper-grain py-12 sm:py-16"
    >
      <ElderModeToggle active={elderMode} />
      <div className="mx-auto max-w-xl px-4 sm:px-6">
        <div className="text-center mb-10">
          <div className="font-serif text-4xl text-rouge mb-3">囍</div>
          <div className="font-serif text-2xl sm:text-[1.8rem] text-ink mb-1">
            {coupleLabel}
          </div>
          <p className="text-ink-soft text-sm">的婚禮回函</p>
        </div>

        <div className="card-soft p-6 sm:p-8 mb-6">
          <div className="text-center mb-6">
            <p className="text-ink-soft text-sm mb-1">親愛的</p>
            <p className="font-serif text-2xl text-ink">{guest.name}</p>
            {guest.relation && (
              <p className="text-xs text-ink-mute mt-1">{guest.relation}</p>
            )}
          </div>

          {submitted && (
            <div className="mb-6 p-4 rounded-lg bg-jade-soft/60 border border-jade/30 text-sm text-ink">
              <strong className="text-jade">✓ 已收到回覆</strong>
              <p className="text-ink-soft text-xs mt-1">
                你已於 {formatDateTW(guest.rsvpAt)} 回覆過了。
                若需更改，可以直接修改下方欄位再送出一次。
              </p>
            </div>
          )}

          <RsvpForm
            token={rsvpToken}
            initial={{
              attendEngagement: guest.rsvpEngagement,
              attendWedding: guest.rsvpWedding,
              plusOne: guest.plusOne,
              plusOneName: guest.plusOneName ?? "",
              withChildren: guest.withChildren,
              childCount: guest.childCount,
              dietary: guest.dietary,
              allergies: guest.allergies ?? "",
              notes: guest.notes ?? "",
            }}
            events={{
              engagement: eventByType.ENGAGEMENT && {
                date: eventByType.ENGAGEMENT.date,
                time: eventByType.ENGAGEMENT.startTime,
                venue: eventByType.ENGAGEMENT.venueName,
                address: eventByType.ENGAGEMENT.venueAddress,
              },
              wedding: eventByType.WEDDING && {
                date: eventByType.WEDDING.date,
                time: eventByType.WEDDING.startTime,
                venue: eventByType.WEDDING.venueName,
                address: eventByType.WEDDING.venueAddress,
              },
            }}
          />
        </div>

        <p className="text-center text-xs text-ink-mute">
          這份回函是新人專屬為你建立的。請不要把連結轉給他人。
        </p>
      </div>
    </main>
  );
}
