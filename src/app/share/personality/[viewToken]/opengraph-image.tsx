import { ImageResponse } from "next/og";
import { prisma } from "@/lib/db";
import { getPersonality, type PersonalityKey } from "@/lib/wizard";

export const alt = "WeddingDoor — 婚禮性格卡";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Per-tone visual scheme — keep in sync with the on-app card aesthetic.
const TONE = {
  rouge: { bg: "linear-gradient(135deg, #fbeef3 0%, #f8c1d2 100%)", accent: "#b04562", band: "linear-gradient(90deg, #d3577a 0%, #b04562 50%, #8a4d96 100%)" },
  plum:  { bg: "linear-gradient(135deg, #f4ecf2 0%, #e6d3eb 100%)", accent: "#6b3676", band: "linear-gradient(90deg, #8a4d96 0%, #6b3676 50%, #b04562 100%)" },
  gold:  { bg: "linear-gradient(135deg, #faf0d8 0%, #ead9b5 100%)", accent: "#a07a3a", band: "linear-gradient(90deg, #b48f4a 0%, #b04562 50%, #8a4d96 100%)" },
  jade:  { bg: "linear-gradient(135deg, #e8f1eb 0%, #d3eadf 100%)", accent: "#3a7058", band: "linear-gradient(90deg, #4a8d72 0%, #b48f4a 50%, #b04562 100%)" },
};

export default async function Image({
  params,
}: {
  params: Promise<{ viewToken: string }>;
}) {
  const { viewToken } = await params;
  const project = await prisma.project.findUnique({
    where: { viewToken },
    select: {
      partnerAName: true,
      partnerBName: true,
      weddingPersonalityKey: true,
      estimatedBudgetTwd: true,
      estimatedGuests: true,
      weddingDate: true,
    },
  });

  const personalityKey = (project?.weddingPersonalityKey ?? "minimal_modern") as PersonalityKey;
  const p = getPersonality(personalityKey);
  const tone = TONE[p.accent];
  const couple =
    [project?.partnerAName, project?.partnerBName].filter(Boolean).join(" & ") ||
    "我們";

  const budgetMan = project?.estimatedBudgetTwd
    ? Math.round(project.estimatedBudgetTwd / 10000)
    : null;
  const guests = project?.estimatedGuests ?? null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: tone.bg,
          position: "relative",
          padding: 0,
          fontFamily: "serif",
        }}
      >
        {/* Top band */}
        <div style={{ width: "100%", height: 8, background: tone.band }} />

        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "40px 80px",
            position: "relative",
          }}
        >
          {/* Decorative blob */}
          <div
            style={{
              position: "absolute",
              top: 40,
              right: 60,
              fontSize: 18,
              letterSpacing: 6,
              color: "#9b8c95",
              textTransform: "uppercase",
              display: "flex",
            }}
          >
            WeddingDoor · 婚禮性格卡
          </div>
          <div
            style={{
              position: "absolute",
              top: 40,
              left: 60,
              fontSize: 16,
              letterSpacing: 4,
              color: tone.accent,
              textTransform: "uppercase",
              display: "flex",
            }}
          >
            Archetype № {String([
              "classic_traditional",
              "minimal_modern",
              "outdoor_party",
              "destination",
              "civil_intimate",
              "small_ceremony",
            ].indexOf(personalityKey) + 1).padStart(2, "0")} / 06
          </div>

          {/* Emoji */}
          <div
            style={{
              fontSize: 180,
              lineHeight: 1,
              marginBottom: 18,
              display: "flex",
            }}
          >
            {p.emoji}
          </div>

          {/* Title */}
          <div
            style={{
              fontSize: 84,
              fontWeight: 600,
              color: "#2a2329",
              letterSpacing: "-0.02em",
              marginBottom: 12,
              display: "flex",
            }}
          >
            {p.title}
          </div>

          {/* Couple */}
          <div
            style={{
              fontSize: 28,
              color: tone.accent,
              letterSpacing: 1,
              marginBottom: 28,
              display: "flex",
            }}
          >
            {couple}
          </div>

          {/* Stats row */}
          <div
            style={{
              display: "flex",
              gap: 56,
              alignItems: "center",
              background: "rgba(255,255,255,0.5)",
              padding: "20px 36px",
              borderRadius: 24,
              border: "1px solid rgba(0,0,0,0.06)",
            }}
          >
            <Stat label="建議籌備" value={`${p.prepMonths.min}–${p.prepMonths.max}`} unit="個月" accent={tone.accent} />
            <Divider />
            <Stat
              label="預算範圍"
              value={`${Math.round(p.budgetTwd.min / 10000)}–${Math.round(p.budgetTwd.max / 10000)}`}
              unit="萬"
              accent={tone.accent}
            />
            {guests !== null && (
              <>
                <Divider />
                <Stat label="預估賓客" value={String(guests)} unit="人" accent={tone.accent} />
              </>
            )}
            {budgetMan !== null && (
              <>
                <Divider />
                <Stat label="你填預算" value={`NT$ ${budgetMan}`} unit="萬" accent={tone.accent} />
              </>
            )}
          </div>

          {/* Footer */}
          <div
            style={{
              position: "absolute",
              bottom: 32,
              fontSize: 16,
              color: "#9b8c95",
              letterSpacing: 4,
              textTransform: "uppercase",
              display: "flex",
            }}
          >
            ✦ weddingdoor.tw ✦
          </div>
        </div>

        {/* Bottom band */}
        <div style={{ width: "100%", height: 8, background: tone.band }} />
      </div>
    ),
    { ...size },
  );
}

function Stat({
  label,
  value,
  unit,
  accent,
}: {
  label: string;
  value: string;
  unit: string;
  accent: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
      }}
    >
      <div
        style={{
          fontSize: 14,
          letterSpacing: 3,
          color: "#9b8c95",
          textTransform: "uppercase",
          display: "flex",
        }}
      >
        {label}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 4,
        }}
      >
        <div style={{ fontSize: 40, fontWeight: 600, color: accent, display: "flex" }}>
          {value}
        </div>
        <div style={{ fontSize: 18, color: "#6b5a63", display: "flex" }}>{unit}</div>
      </div>
    </div>
  );
}

function Divider() {
  return (
    <div
      style={{
        width: 1,
        height: 40,
        background: "rgba(0,0,0,0.08)",
        display: "flex",
      }}
    />
  );
}
