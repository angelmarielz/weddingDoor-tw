"use client";

import { useEffect, useRef, useState } from "react";

/** Nominatim search result shape we care about. */
type Suggestion = {
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
  address: {
    country?: string;
    state?: string;        // 直轄市 / 縣 (e.g. 臺北市)
    county?: string;       // 縣
    city?: string;         // 市
    city_district?: string;
    town?: string;
    village?: string;
    suburb?: string;
    neighbourhood?: string;
    road?: string;
    house_number?: string;
  };
};

/** Pick a useful Taiwan city/county label from a Nominatim result. */
function cityFromAddress(a: Suggestion["address"]): string {
  return (
    a.city ||
    a.county ||
    a.state ||
    a.town ||
    a.city_district ||
    a.suburb ||
    ""
  );
}

/** Short label for the dropdown item. */
function shortLabel(s: Suggestion): string {
  const a = s.address;
  const parts = [
    a.state,
    a.county && a.county !== a.state ? a.county : undefined,
    a.city && a.city !== a.county && a.city !== a.state ? a.city : undefined,
    a.suburb || a.town || a.village,
    a.neighbourhood,
    a.road,
    a.house_number,
  ].filter(Boolean);
  return parts.join(" ") || s.display_name;
}

export function AddressAutocomplete({
  defaultValue = "",
  name = "address",
  cityFieldId,
  latFieldId,
  lngFieldId,
  placeholder = "輸入地點（例：台北市信義區）",
  label = "地點 / 地址",
}: {
  defaultValue?: string;
  name?: string;
  cityFieldId?: string;
  latFieldId?: string;
  lngFieldId?: string;
  placeholder?: string;
  label?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const [picked, setPicked] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastQueryRef = useRef("");

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (abortRef.current) abortRef.current.abort();

    const trimmed = value.trim();
    if (trimmed.length < 2 || picked) {
      setSuggestions([]);
      return;
    }
    if (trimmed === lastQueryRef.current) return;

    debounceRef.current = setTimeout(async () => {
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      lastQueryRef.current = trimmed;
      setLoading(true);
      try {
        const params = new URLSearchParams({
          q: trimmed,
          format: "json",
          countrycodes: "tw",
          limit: "6",
          "accept-language": "zh-TW",
          addressdetails: "1",
        });
        const r = await fetch(
          `https://nominatim.openstreetmap.org/search?${params.toString()}`,
          { signal: ctrl.signal },
        );
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const data = (await r.json()) as Suggestion[];
        setSuggestions(data);
        setOpen(true);
        setHighlight(-1);
      } catch (err) {
        const e = err as Error;
        if (e.name !== "AbortError") {
          // silent
        }
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [value, picked]);

  // outside click closes panel
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function setHidden(id: string | undefined, val: string) {
    if (!id) return;
    const el = document.getElementById(id) as HTMLInputElement | null;
    if (el) el.value = val;
  }

  function pick(s: Suggestion) {
    setValue(shortLabel(s));
    setOpen(false);
    setSuggestions([]);
    setPicked(true);
    setHidden(cityFieldId, cityFromAddress(s.address));
    setHidden(latFieldId, s.lat);
    setHidden(lngFieldId, s.lon);
  }

  function clear() {
    setValue("");
    setPicked(false);
    setSuggestions([]);
    setHidden(cityFieldId, "");
    setHidden(latFieldId, "");
    setHidden(lngFieldId, "");
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || suggestions.length === 0) {
      if (e.key === "Escape") setOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      if (highlight >= 0 && highlight < suggestions.length) {
        e.preventDefault();
        pick(suggestions[highlight]);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <label className="text-xs text-ink-soft block mb-1.5">{label}</label>
      <div className="relative">
        <input
          type="text"
          name={name}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setPicked(false);
          }}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full pl-9 pr-9 py-2 rounded-md border border-line bg-white text-ink focus:outline-none focus:ring-2 focus:ring-rouge/30 focus:border-rouge"
        />
        <span
          className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute text-sm"
          aria-hidden
        >
          📍
        </span>
        {loading ? (
          <span
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-ink-mute"
            aria-live="polite"
          >
            搜尋…
          </span>
        ) : value ? (
          <button
            type="button"
            onClick={clear}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-paper-deep flex items-center justify-center text-ink-mute hover:text-rouge"
            aria-label="清除"
            tabIndex={-1}
          >
            ×
          </button>
        ) : null}
      </div>

      {open && suggestions.length > 0 && (
        <div
          role="listbox"
          className="absolute z-30 left-0 right-0 mt-1 bg-white border border-line rounded-md shadow-lg max-h-80 overflow-y-auto"
        >
          {suggestions.map((s, i) => (
            <button
              key={`${s.lat}-${s.lon}-${i}`}
              type="button"
              role="option"
              aria-selected={highlight === i}
              onMouseEnter={() => setHighlight(i)}
              onClick={() => pick(s)}
              className={`w-full text-left px-3 py-2 text-sm border-b border-line-soft last:border-0 transition-colors ${
                highlight === i ? "bg-rouge-tint" : "hover:bg-paper-deep/50"
              }`}
            >
              <div className="text-ink leading-tight">{shortLabel(s)}</div>
              <div className="text-[10.5px] text-ink-mute mt-0.5 truncate">
                {s.display_name}
              </div>
            </button>
          ))}
          <div className="px-3 py-1.5 text-[10px] text-ink-mute bg-paper-deep/30 border-t border-line-soft">
            地址資料由 OpenStreetMap 提供
          </div>
        </div>
      )}

      {open && !loading && suggestions.length === 0 && value.trim().length >= 2 && (
        <div className="absolute z-30 left-0 right-0 mt-1 bg-white border border-line rounded-md px-3 py-3 text-xs text-ink-soft">
          找不到符合的地址。試試只輸入縣市或路名。
        </div>
      )}
    </div>
  );
}
