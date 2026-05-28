"use client";

/**
 * 「我 / 對方 / 兩人一起」三色 chip。
 * 已指派的 chip 高亮 + 顯示自訂 shortLabel；未指派時顯示靜態 label。
 */
export function AssignChip({
  label,
  shortLabel,
  value,
  current,
  disabled,
  onClick,
}: {
  label: string;
  shortLabel: string;
  value: "partnerA" | "partnerB" | "both";
  current: string | null;
  disabled: boolean;
  onClick: () => void;
}) {
  const active = current === value;
  const toneClass =
    value === "both"
      ? "bg-rouge-tint border-rouge/40 text-rouge-deep"
      : value === "partnerA"
        ? "bg-plum-soft/70 border-plum/40 text-plum-deep"
        : "bg-jade-soft/70 border-jade/40 text-jade";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={shortLabel + (active ? "（已指派）" : "")}
      className={
        "text-[10.5px] px-1.5 py-0.5 rounded-full border transition-all " +
        (active
          ? toneClass + " ring-1 ring-current/30"
          : "border-line-soft text-ink-mute bg-white/60 hover:border-rouge/30 hover:text-rouge-deep")
      }
    >
      {active ? shortLabel : label}
    </button>
  );
}
