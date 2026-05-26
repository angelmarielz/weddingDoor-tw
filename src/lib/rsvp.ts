import { prisma } from "@/lib/db";
import type { Dietary, Rsvp } from "@prisma/client";

export async function findGuestByRsvpToken(token: string) {
  return prisma.guest.findUnique({
    where: { rsvpToken: token },
    include: {
      project: {
        select: {
          partnerAName: true,
          partnerBName: true,
          themeColor: true,
          events: {
            select: {
              type: true,
              date: true,
              startTime: true,
              venueName: true,
              venueAddress: true,
            },
          },
        },
      },
    },
  });
}

export interface RsvpAnswer {
  attendEngagement?: Rsvp;
  attendWedding?: Rsvp;
  attendTea?: Rsvp;
  plusOne?: boolean;
  plusOneName?: string;
  withChildren?: boolean;
  childCount?: number;
  dietary?: Dietary;
  allergies?: string;
  notes?: string;
}

export async function submitRsvp(guestId: string, answer: RsvpAnswer) {
  return prisma.guest.update({
    where: { id: guestId },
    data: {
      ...(answer.attendEngagement !== undefined && {
        rsvpEngagement: answer.attendEngagement,
      }),
      ...(answer.attendWedding !== undefined && {
        rsvpWedding: answer.attendWedding,
      }),
      ...(answer.attendTea !== undefined && { rsvpTea: answer.attendTea }),
      ...(answer.plusOne !== undefined && { plusOne: answer.plusOne }),
      ...(answer.plusOneName !== undefined && {
        plusOneName: answer.plusOneName?.trim() || null,
      }),
      ...(answer.withChildren !== undefined && {
        withChildren: answer.withChildren,
      }),
      ...(answer.childCount !== undefined && {
        childCount: Math.max(0, Math.min(10, Math.trunc(answer.childCount))),
      }),
      ...(answer.dietary !== undefined && { dietary: answer.dietary }),
      ...(answer.allergies !== undefined && {
        allergies: answer.allergies?.trim() || null,
      }),
      ...(answer.notes !== undefined && {
        notes: answer.notes?.trim() || null,
      }),
      rsvpAt: new Date(),
    },
  });
}
