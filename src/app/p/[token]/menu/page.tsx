import { notFound } from "next/navigation";
import { findProjectByEditToken } from "@/lib/project";
import { listMenuCourses } from "@/lib/menu";
import { MenuEditor } from "./menu-editor";

export const metadata = { title: "喜宴菜單" };

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function MenuPage({ params }: PageProps) {
  const { token } = await params;
  const project = await findProjectByEditToken(token);
  if (!project) notFound();

  const allCourses = await listMenuCourses(project.id);
  const byEvent = {
    WEDDING: allCourses.filter((c) => c.eventType === "WEDDING"),
    ENGAGEMENT: allCourses.filter((c) => c.eventType === "ENGAGEMENT"),
    TEA: allCourses.filter((c) => c.eventType === "TEA"),
    RETURN: allCourses.filter((c) => c.eventType === "RETURN"),
    OTHER: allCourses.filter(
      (c) =>
        c.eventType !== "WEDDING" &&
        c.eventType !== "ENGAGEMENT" &&
        c.eventType !== "TEA" &&
        c.eventType !== "RETURN",
    ),
  };

  const coupleLabel =
    [project.partnerAName, project.partnerBName].filter(Boolean).join(" & ") ||
    "新人";

  return (
    <div className="space-y-8">
      <header>
        <span className="pill pill-rouge mb-3">喜宴菜單</span>
        <h1 className="font-serif text-3xl sm:text-[2.2rem] mt-1">
          {allCourses.length} 道菜
        </h1>
        <p className="text-ink-soft text-sm mt-2">
          標準台灣婚宴是 12 道（取「十全十美再加二」）。
          可依會館實際菜色調整，列印出來放在桌上給賓客。
        </p>
      </header>

      <MenuEditor token={token} coupleLabel={coupleLabel} byEvent={byEvent} />
    </div>
  );
}
