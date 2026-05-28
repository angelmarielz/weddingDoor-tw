import { formatDateTW } from "@/lib/utils";

export function labelAuthor(tag: string) {
  switch (tag) {
    case "partnerA":
      return "新娘寫";
    case "partnerB":
      return "新郎寫";
    case "both":
      return "兩人共同";
    case "self":
      return "我";
    default:
      return tag;
  }
}

export function labelForMilestone(
  key: string,
  weddingDate: Date | null,
  engagementDate: Date | null,
): string | null {
  if (key.startsWith("event:WEDDING")) {
    return weddingDate ? `結婚日 · ${formatDateTW(weddingDate)}` : "結婚日";
  }
  if (key.startsWith("event:ENGAGEMENT")) {
    return engagementDate
      ? `訂婚日 · ${formatDateTW(engagementDate)}`
      : "訂婚日";
  }
  if (key.startsWith("event:")) {
    return key.replace("event:", "");
  }
  if (key.startsWith("checklist:")) {
    return "里程碑";
  }
  return null;
}
