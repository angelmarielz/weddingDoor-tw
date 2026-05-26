"use client";

import { useEffect } from "react";

/**
 * Triggers window.print() on mount. Used with ?auto=1.
 */
export function PrintAutoTrigger() {
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        window.print();
      } catch {
        /* user blocked print, ignore */
      }
    }, 350);
    return () => clearTimeout(t);
  }, []);
  return null;
}

/**
 * Manual "列印 / 存成 PDF" button — small client island so the page itself
 * can stay server-rendered.
 */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn-primary inline-flex items-center px-4 py-1.5 rounded-md text-white text-sm font-medium"
    >
      列印 / 存成 PDF
    </button>
  );
}
