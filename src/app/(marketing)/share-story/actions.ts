"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

const TONES = ["rouge", "plum", "gold", "jade"] as const;
const EMOJI_BY_PERSONALITY: Record<string, string> = {
  classic_traditional: "🏮",
  minimal_modern: "💎",
  outdoor_party: "🌿",
  destination: "✈️",
  civil_intimate: "📄",
  small_ceremony: "🤍",
};

export async function submitTestimonialAction(fd: FormData) {
  const coupleLabel = String(fd.get("coupleLabel") ?? "").trim().slice(0, 80);
  const story = String(fd.get("story") ?? "").trim().slice(0, 600);
  const featureHighlight = String(fd.get("featureHighlight") ?? "")
    .trim()
    .slice(0, 120);

  // Minimum content guard — silently bounce back if malformed
  if (!coupleLabel || !story || !featureHighlight || story.length < 30) {
    return;
  }

  const region = String(fd.get("region") ?? "").trim().slice(0, 40) || null;
  const weddingMonth =
    String(fd.get("weddingMonth") ?? "").trim().slice(0, 40) || null;
  const personalityKey =
    String(fd.get("personalityKey") ?? "").trim() || null;
  const takeaway = String(fd.get("takeaway") ?? "").trim().slice(0, 160) || null;
  const contactEmail =
    String(fd.get("contactEmail") ?? "").trim().slice(0, 120) || null;

  // Auto-pick an emoji / tone based on personality so admins don't have to.
  const emoji = personalityKey
    ? (EMOJI_BY_PERSONALITY[personalityKey] ?? "✦")
    : "✦";
  // Deterministic tone rotation so the homepage stays visually balanced.
  const counter = await prisma.testimonial.count();
  const tone = TONES[counter % TONES.length];

  await prisma.testimonial.create({
    data: {
      coupleLabel,
      region,
      weddingMonth,
      personalityKey,
      emoji,
      story,
      featureHighlight,
      takeaway,
      tone,
      contactEmail,
      isApproved: false, // moderation required
    },
  });

  redirect("/share-story/thanks");
}
