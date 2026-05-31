"use client";

/**
 * useAutoSave — debounced autosave for controlled forms.
 *
 * Why we need it:
 *  - User finds per-section save buttons unintuitive ("easy to forget").
 *  - Editor has 7+ panels; we want each to autosave on idle.
 *
 * Key guarantees:
 *  - Per-section MUTEX: at most one save in flight. If a save completes
 *    while data has drifted further (user kept typing during save), we
 *    immediately queue another save so the latest input always wins.
 *  - TOUCHED guard: never autosaves on initial mount. Only fires after
 *    user has actually edited (data diverged from `initial`). The flag is
 *    sticky so editing back to initial values still triggers a save when
 *    the server already has a divergent version.
 *  - Debounced: defaults to 1500 ms idle. Resets on every keystroke.
 *  - Stable `saveNow`: callable from a parent "Save all" coordinator
 *    without re-triggering effects.
 *  - Status state machine: idle | dirty | saving | saved | error | blocked.
 *    `blocked` is for callers that gate autosave on validation
 *    (e.g. invalid slug format).
 *
 * Cost & caveats:
 *  - Deep-equal via JSON.stringify. Caller must normalize defaults so the
 *    serialized initial matches what controlled state would produce.
 *  - Best-effort unmount flush only — for in-app navigation, rely on the
 *    coordinator's beforeunload + per-section status badge.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type AutoSaveStatus =
  | "idle"
  | "dirty"
  | "saving"
  | "saved"
  | "error"
  | "blocked";

export interface UseAutoSaveResult {
  status: AutoSaveStatus;
  isDirty: boolean;
  lastSavedAt: Date | null;
  saveNow: () => Promise<void>;
  errorMessage: string | null;
}

export interface UseAutoSaveOptions<T> {
  data: T;
  initial: T;
  save: (data: T) => Promise<void>;
  debounceMs?: number;
  enabled?: boolean;
  savedDisplayMs?: number;
}

type SaveResultState =
  | { kind: "none" }
  | { kind: "saving" }
  | { kind: "saved" }
  | { kind: "error"; message: string };

function serialize<T>(x: T): string {
  return JSON.stringify(x);
}

export function useAutoSave<T>({
  data,
  initial,
  save,
  debounceMs = 1500,
  enabled = true,
  savedDisplayMs = 2500,
}: UseAutoSaveOptions<T>): UseAutoSaveResult {
  // Initial serialized snapshot; captured exactly once via lazy initializer.
  const [initialString] = useState(() => serialize(initial));

  // Mirror of the latest server-acknowledged data; updated after each
  // successful save so we can derive `isDirty` during render.
  const [lastSavedString, setLastSavedString] = useState(initialString);

  // Sticky "user has touched this form" flag. Once true, autosave will fire
  // whenever data differs from the server snapshot, even if the user has
  // edited back to the original initial value.
  const [touched, setTouched] = useState(false);

  // Imperative side-channel state that performSave drives. Combined with
  // `isDirty` and `enabled` during render to derive the final status.
  const [saveResult, setSaveResult] = useState<SaveResultState>({
    kind: "none",
  });
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  // Refs are only ever read inside callbacks / effects, never during render.
  const dataRef = useRef(data);
  const saveRef = useRef(save);
  const lastSavedStringRef = useRef(initialString);
  const inFlightRef = useRef<Promise<void> | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const savedRevertTimerRef = useRef<number | null>(null);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);
  useEffect(() => {
    saveRef.current = save;
  }, [save]);
  useEffect(() => {
    lastSavedStringRef.current = lastSavedString;
  }, [lastSavedString]);

  // Memoize to avoid re-stringifying the entire form on every keystroke.
  // For Album / Story with large arrays this was the dominant hot path
  // (10–50 KB serialization * 10+ keystrokes / second). useMemo's referential
  // identity check on `data` keeps this O(1) until the parent passes a new
  // object — which is exactly when we want to recompute.
  const currentString = useMemo(() => serialize(data), [data]);
  const isDirty = currentString !== lastSavedString;

  // Calling setState during render is supported by React when the new value
  // would change; React bails out otherwise. We use it to flip `touched` on
  // first divergence without spawning an effect.
  if (!touched && currentString !== initialString) {
    setTouched(true);
  }

  const status: AutoSaveStatus =
    saveResult.kind === "saving"
      ? "saving"
      : saveResult.kind === "error"
        ? "error"
        : !isDirty
          ? saveResult.kind === "saved"
            ? "saved"
            : "idle"
          : !enabled
            ? "blocked"
            : "dirty";

  const performSave = useCallback(async (): Promise<void> => {
    const snapshot = dataRef.current;
    const snapshotString = serialize(snapshot);
    setSaveResult({ kind: "saving" });
    try {
      await saveRef.current(snapshot);
      lastSavedStringRef.current = snapshotString;
      setLastSavedString(snapshotString);
      setLastSavedAt(new Date());
      setSaveResult({ kind: "saved" });
      if (savedRevertTimerRef.current != null) {
        window.clearTimeout(savedRevertTimerRef.current);
      }
      savedRevertTimerRef.current = window.setTimeout(() => {
        savedRevertTimerRef.current = null;
        setSaveResult((s) => (s.kind === "saved" ? { kind: "none" } : s));
      }, savedDisplayMs);
    } catch (err) {
      console.error("autosave failed", err);
      const message = err instanceof Error ? err.message : String(err);
      setSaveResult({ kind: "error", message });
    }
  }, [savedDisplayMs]);

  const saveNow = useCallback(async (): Promise<void> => {
    if (debounceTimerRef.current != null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (inFlightRef.current) {
      try {
        await inFlightRef.current;
      } catch {
        /* performSave already surfaced the error */
      }
      const drifted =
        serialize(dataRef.current) !== lastSavedStringRef.current;
      if (!drifted) return;
    }
    const p = performSave();
    inFlightRef.current = p;
    try {
      await p;
    } finally {
      if (inFlightRef.current === p) inFlightRef.current = null;
    }
  }, [performSave]);

  // Debounced trigger: wait for the user to stop typing, then save.
  useEffect(() => {
    if (!enabled || !isDirty || !touched) return;
    if (debounceTimerRef.current != null) {
      window.clearTimeout(debounceTimerRef.current);
    }
    const id = window.setTimeout(() => {
      if (debounceTimerRef.current === id) debounceTimerRef.current = null;
      void saveNow();
    }, debounceMs);
    debounceTimerRef.current = id;
    return () => {
      window.clearTimeout(id);
      if (debounceTimerRef.current === id) debounceTimerRef.current = null;
    };
  }, [currentString, isDirty, touched, enabled, debounceMs, saveNow]);

  // Cleanup + best-effort flush on unmount. Treated as best-effort because
  // server actions issued during unmount cannot block the React tree. We
  // intentionally read the latest ref values inside the cleanup — that is
  // the whole point of using refs for "current data at unmount time".
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current != null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      if (savedRevertTimerRef.current != null) {
        window.clearTimeout(savedRevertTimerRef.current);
        savedRevertTimerRef.current = null;
      }
      const latestData = dataRef.current;
      const latestString = serialize(latestData);
      if (latestString !== lastSavedStringRef.current) {
        void saveRef.current(latestData).catch(() => {
          /* best-effort */
        });
      }
    };
  }, []);

  return {
    status,
    isDirty: touched && isDirty,
    lastSavedAt,
    saveNow,
    errorMessage: saveResult.kind === "error" ? saveResult.message : null,
  };
}
