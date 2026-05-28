export function isPersonalityNote(title: string): boolean {
  return /婚禮性格卡|Wedding Personality/i.test(title);
}

export function stripMarkdown(s: string): string {
  return s
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/^[-*]\s+/gm, "")
    .replace(/^\d+\.\s+/gm, "")
    .replace(/^#+\s+/gm, "");
}
