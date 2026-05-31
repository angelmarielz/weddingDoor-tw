"use client";

/**
 * Editor-wide autosave coordinator.
 *
 * Sections plug into this via `useRegisterAutoSave(key, label, hook)`. The
 * provider keeps a registry of per-section `{ status, isDirty, saveNow }`
 * snapshots, exposes a derived global status + pending count for the
 * floating status bar, and offers `saveAll()` that flushes everything in
 * parallel.
 *
 * Performance: the provider exposes TWO contexts:
 *   - `AutoSaveMutatorsContext` — stable callbacks (`setEntry`, `removeEntry`,
 *     `saveAll`). Its value never changes after mount, so the eight section
 *     panels that consume it via `useRegisterAutoSave` are NOT re-rendered
 *     when any other section types. (Each section already re-renders on its
 *     own keystrokes for its controlled inputs.)
 *   - `AutoSaveStateContext` — derived global state (status, pending count,
 *     timestamps). Updates on every section's autosave hook transition.
 *     Only the floating `SaveStatusBar` consumes this, so the keystroke ->
 *     re-render fan-out stays contained to one tiny component.
 *
 * Implementation notes:
 * - The registry is a plain Map kept in state. We swap to a fresh Map on
 *   every mutation so React detects the change.
 * - Each section's entry object is memoized by the section against its own
 *   primitives (status/isDirty/saveNow). The effect re-runs when any of
 *   them change, so the registry stays current. Unregistration happens
 *   only on real unmount.
 * - `beforeunload` is wired whenever pendingCount > 0 so the browser warns
 *   if the user closes the tab mid-save.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AutoSaveStatus } from "@/lib/use-autosave";
import { revalidateWebsiteAfterAutosave } from "./actions";

const QUIET_REVALIDATE_DELAY_MS = 8_000;

interface SectionEntry {
  label: string;
  status: AutoSaveStatus;
  isDirty: boolean;
  saveNow: () => Promise<void>;
}

interface AutoSaveMutators {
  setEntry: (key: string, entry: SectionEntry) => void;
  removeEntry: (key: string) => void;
  saveAll: () => Promise<void>;
}

interface AutoSaveState {
  globalStatus: AutoSaveStatus;
  pendingCount: number;
  errorSections: string[];
  blockedSections: string[];
  savingSections: string[];
  lastSavedAt: Date | null;
  isSavingAll: boolean;
}

const AutoSaveMutatorsContext = createContext<AutoSaveMutators | null>(null);
const AutoSaveStateContext = createContext<AutoSaveState | null>(null);

export function AutoSaveProvider({
  token,
  children,
}: {
  token: string;
  children: ReactNode;
}) {
  const [registry, setRegistry] = useState<Map<string, SectionEntry>>(
    () => new Map(),
  );
  const registryRef = useRef(registry);
  useEffect(() => {
    registryRef.current = registry;
  }, [registry]);

  const [isSavingAll, setIsSavingAll] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const tokenRef = useRef(token);
  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  const setEntry = useCallback((key: string, entry: SectionEntry) => {
    setRegistry((prev) => {
      const existing = prev.get(key);
      if (
        existing &&
        existing.status === entry.status &&
        existing.isDirty === entry.isDirty &&
        existing.label === entry.label &&
        existing.saveNow === entry.saveNow
      ) {
        return prev;
      }
      const next = new Map(prev);
      next.set(key, entry);
      return next;
    });
  }, []);

  const removeEntry = useCallback((key: string) => {
    setRegistry((prev) => {
      if (!prev.has(key)) return prev;
      const next = new Map(prev);
      next.delete(key);
      return next;
    });
  }, []);

  const {
    globalStatus,
    pendingCount,
    errorSections,
    blockedSections,
    savingSections,
  } = useMemo(() => {
    const entries = Array.from(registry.entries());
    const saving = entries.filter(([, e]) => e.status === "saving");
    const errors = entries.filter(([, e]) => e.status === "error");
    const blocked = entries.filter(([, e]) => e.status === "blocked");
    const dirty = entries.filter(([, e]) => e.isDirty);
    const savedRecent = entries.filter(([, e]) => e.status === "saved");

    let status: AutoSaveStatus = "idle";
    if (saving.length > 0) status = "saving";
    else if (errors.length > 0) status = "error";
    else if (blocked.length > 0) status = "blocked";
    else if (dirty.length > 0) status = "dirty";
    else if (savedRecent.length > 0) status = "saved";

    const pending = new Set<string>();
    for (const [k] of saving) pending.add(k);
    for (const [k] of dirty) pending.add(k);

    return {
      globalStatus: status,
      pendingCount: pending.size,
      errorSections: errors.map(([, e]) => e.label),
      blockedSections: blocked.map(([, e]) => e.label),
      savingSections: saving.map(([, e]) => e.label),
    };
  }, [registry]);

  const saveAll = useCallback(async () => {
    // Only flush sections that actually need it. Sections in `saved`/`idle`
    // shouldn't issue a server action just because the user pressed the
    // global button (no-op writes still hit the DB and revalidate path).
    const snapshot = Array.from(registryRef.current.values()).filter(
      (e) => e.isDirty || e.status === "error",
    );
    if (snapshot.length === 0) {
      // Nothing to flush but the user still asked — surface a fresh "saved"
      // timestamp so the UI confirms the click.
      setLastSavedAt(new Date());
      return;
    }
    setIsSavingAll(true);
    try {
      await Promise.allSettled(snapshot.map((e) => e.saveNow()));
      setLastSavedAt(new Date());
      try {
        await revalidateWebsiteAfterAutosave(tokenRef.current);
      } catch {
        // best effort — the next debounced revalidate will catch it
      }
    } finally {
      setIsSavingAll(false);
    }
  }, []);

  // Quiet-period revalidation: when nothing is dirty or saving, wait
  // QUIET_REVALIDATE_DELAY_MS then refresh the public website so it picks up
  // the autosaved changes without the user clicking "save all".
  const quietRevalidateRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (quietRevalidateRef.current) {
      clearTimeout(quietRevalidateRef.current);
      quietRevalidateRef.current = null;
    }
    if (globalStatus !== "saved" || pendingCount > 0) return;
    quietRevalidateRef.current = setTimeout(() => {
      void revalidateWebsiteAfterAutosave(tokenRef.current).catch(() => {});
    }, QUIET_REVALIDATE_DELAY_MS);
    return () => {
      if (quietRevalidateRef.current) {
        clearTimeout(quietRevalidateRef.current);
        quietRevalidateRef.current = null;
      }
    };
  }, [globalStatus, pendingCount]);

  useEffect(() => {
    if (pendingCount === 0) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [pendingCount]);

  // Mutators value is stable: all three callbacks are created once via
  // useCallback with empty deps, so this object literally never changes
  // identity after mount. Sections consuming this context will not
  // re-render when other sections type.
  const mutators = useMemo<AutoSaveMutators>(
    () => ({ setEntry, removeEntry, saveAll }),
    [setEntry, removeEntry, saveAll],
  );

  const state = useMemo<AutoSaveState>(
    () => ({
      globalStatus,
      pendingCount,
      errorSections,
      blockedSections,
      savingSections,
      lastSavedAt,
      isSavingAll,
    }),
    [
      globalStatus,
      pendingCount,
      errorSections,
      blockedSections,
      savingSections,
      lastSavedAt,
      isSavingAll,
    ],
  );

  return (
    <AutoSaveMutatorsContext.Provider value={mutators}>
      <AutoSaveStateContext.Provider value={state}>
        {children}
      </AutoSaveStateContext.Provider>
    </AutoSaveMutatorsContext.Provider>
  );
}

/**
 * Read both mutators and derived state. Use this only in components that
 * actually render derived state (the floating save bar). Section editors
 * should use {@link useRegisterAutoSave} so they don't subscribe to the
 * frequently-changing state slice.
 */
export function useAutoSaveCoordinator(): AutoSaveMutators & AutoSaveState {
  const mutators = useContext(AutoSaveMutatorsContext);
  const state = useContext(AutoSaveStateContext);
  if (!mutators || !state) {
    throw new Error(
      "useAutoSaveCoordinator must be used within <AutoSaveProvider>",
    );
  }
  return { ...mutators, ...state };
}

export interface AutoSaveHandle {
  status: AutoSaveStatus;
  isDirty: boolean;
  saveNow: () => Promise<void>;
}

export function useRegisterAutoSave(
  key: string,
  label: string,
  handle: AutoSaveHandle,
) {
  // Sections only need the stable mutators — subscribing to the state
  // context would re-render every panel whenever any other section's
  // status or dirty flag changes (very hot, since dirty flips per keystroke).
  const mutators = useContext(AutoSaveMutatorsContext);
  const { status, isDirty, saveNow } = handle;

  useEffect(() => {
    if (!mutators) return;
    mutators.setEntry(key, { label, status, isDirty, saveNow });
  }, [mutators, key, label, status, isDirty, saveNow]);

  useEffect(() => {
    if (!mutators) return;
    return () => mutators.removeEntry(key);
  }, [mutators, key]);
}
