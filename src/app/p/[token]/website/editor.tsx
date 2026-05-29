"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import type { GuestbookEntry, WeddingEvent } from "@prisma/client";
import { cn } from "@/lib/utils";
import { PAGE_LABELS, PUBLIC_PAGE_ORDER, type PageKey } from "@/lib/website";
import { SettingsSection } from "./settings-section";
import { HomeSection } from "./sections/home-section";
import { StorySection } from "./sections/story-section";
import { InfoSection } from "./sections/info-section";
import { LocationSection } from "./sections/location-section";
import { AlbumSection } from "./sections/album-section";
import { RsvpSection } from "./sections/rsvp-section";
import { GuestbookSection } from "./sections/guestbook-section";
import { AutoSaveProvider } from "./autosave-context";
import { SaveStatusBar } from "./save-status-bar";

type Tab = PageKey | "settings";

const TABS: { key: Tab; label: string }[] = [
  { key: "settings", label: "設定" },
  ...PUBLIC_PAGE_ORDER.map((k) => ({ key: k as Tab, label: PAGE_LABELS[k] })),
];

interface PageData {
  id: string;
  title: string;
  content: unknown;
  isPublic: boolean;
}

interface EditorProps {
  token: string;
  slug: string;
  themeColor: string;
  themeStyle: string;
  coverPhoto: string;
  partnerAName: string;
  partnerBName: string;
  pages: Partial<Record<PageKey, PageData>>;
  events: WeddingEvent[];
  guestbookEntries: GuestbookEntry[];
  rsvpGuestCount: number;
  activeTab: Tab;
  publicBaseUrl: string;
}

export function WebsiteEditor(props: EditorProps) {
  return (
    <AutoSaveProvider token={props.token}>
      <EditorInner {...props} />
      <SaveStatusBar />
    </AutoSaveProvider>
  );
}

function EditorInner({
  token,
  slug,
  themeColor,
  themeStyle,
  coverPhoto,
  partnerAName,
  partnerBName,
  pages,
  events,
  guestbookEntries,
  rsvpGuestCount,
  activeTab: initialTab,
  publicBaseUrl,
}: EditorProps) {
  const [active, setActive] = useState<Tab>(initialTab);
  // Keep-alive: once visited, panels stay mounted (hidden) so their autosave
  // state survives tab switches and continues saving in the background.
  const [visited, setVisited] = useState<Set<Tab>>(
    () => new Set<Tab>([initialTab]),
  );

  const onSelect = useCallback((key: Tab) => {
    setActive(key);
    setVisited((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  }, []);

  return (
    <div className="space-y-5 pb-24">
      {/* Tabs */}
      <div className="card-flat p-1.5 overflow-x-auto -mx-1 px-1">
        <div className="flex gap-1 min-w-max">
          {TABS.map((t) => {
            const page = t.key !== "settings" ? pages[t.key as PageKey] : null;
            const hidden = page && !page.isPublic;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => onSelect(t.key)}
                className={cn(
                  "relative px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors",
                  active === t.key
                    ? "bg-rouge text-white"
                    : "text-ink-soft hover:text-ink hover:bg-paper-deep",
                )}
              >
                {t.label}
                {hidden && (
                  <span
                    className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-ink-mute align-middle"
                    title="未發佈"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lazy keep-alive panels: each panel is mounted on first visit and
          then hidden when the user switches away, so unsaved edits stay in
          memory and autosave keeps running in the background. */}
      <div>
        {visited.has("settings") && (
          <Panel hidden={active !== "settings"}>
            <SettingsSection
              token={token}
              slug={slug}
              themeColor={themeColor}
              themeStyle={themeStyle}
              coverPhoto={coverPhoto}
              partnerAName={partnerAName}
              partnerBName={partnerBName}
              publicBaseUrl={publicBaseUrl}
            />
          </Panel>
        )}
        {visited.has("home") && (
          <Panel hidden={active !== "home"}>
            <HomeSection
              token={token}
              page={pages.home}
              previewUrl={publicBaseUrl}
            />
          </Panel>
        )}
        {visited.has("story") && (
          <Panel hidden={active !== "story"}>
            <StorySection
              token={token}
              page={pages.story}
              previewUrl={publicBaseUrl}
            />
          </Panel>
        )}
        {visited.has("info") && (
          <Panel hidden={active !== "info"}>
            <InfoSection
              token={token}
              page={pages.info}
              events={events}
              previewUrl={publicBaseUrl}
            />
          </Panel>
        )}
        {visited.has("location") && (
          <Panel hidden={active !== "location"}>
            <LocationSection
              token={token}
              page={pages.location}
              previewUrl={publicBaseUrl}
            />
          </Panel>
        )}
        {visited.has("album") && (
          <Panel hidden={active !== "album"}>
            <AlbumSection
              token={token}
              page={pages.album}
              previewUrl={publicBaseUrl}
            />
          </Panel>
        )}
        {visited.has("rsvp") && (
          <Panel hidden={active !== "rsvp"}>
            <RsvpSection
              token={token}
              page={pages.rsvp}
              previewUrl={publicBaseUrl}
              guestCount={rsvpGuestCount}
            />
          </Panel>
        )}
        {visited.has("guestbook") && (
          <Panel hidden={active !== "guestbook"}>
            <GuestbookSection
              token={token}
              page={pages.guestbook}
              entries={guestbookEntries}
              previewUrl={publicBaseUrl}
            />
          </Panel>
        )}
      </div>

      <p className="text-xs text-ink-mute text-center">
        公開網址：
        <Link
          href={publicBaseUrl}
          target="_blank"
          className="text-rouge hover:text-rouge-deep ml-1"
        >
          {publicBaseUrl}
        </Link>
      </p>
    </div>
  );
}

function Panel({
  hidden,
  children,
}: {
  hidden: boolean;
  children: React.ReactNode;
}) {
  // `hidden` attribute sets display:none — preserves React tree (state +
  // effects) but removes from view. Required so autosave hooks keep their
  // refs/timers alive across tab switches.
  return <div hidden={hidden}>{children}</div>;
}

