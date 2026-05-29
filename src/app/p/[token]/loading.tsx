/**
 * Suspense fallback when navigating between sub-pages of a project workspace
 * (e.g. sidebar nav: dashboard → checklist → dresses). The shared
 * `/p/[token]/layout.tsx` stays mounted, so this only covers the inner page.
 *
 * For initial entry into the workspace from outside, the layout itself does an
 * uncached DB fetch and blocks; the global <NavProgress> bar covers that wait.
 */
export default function ProjectWorkspaceLoading() {
  return (
    <div
      className="min-h-[60vh] px-4 sm:px-6 py-6 sm:py-8"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="sr-only">頁面載入中…</div>

      <div className="max-w-5xl mx-auto space-y-5">
        <div className="card-flat p-5 space-y-3">
          <div className="h-5 w-40 rounded bg-line/70 wd-skeleton-shimmer" />
          <div className="h-3.5 w-72 max-w-full rounded bg-line-soft wd-skeleton-shimmer" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card-soft p-5 space-y-3">
              <div className="h-4 w-24 rounded bg-line/70 wd-skeleton-shimmer" />
              <div className="h-3 w-full rounded bg-line-soft wd-skeleton-shimmer" />
              <div className="h-3 w-5/6 rounded bg-line-soft wd-skeleton-shimmer" />
              <div className="h-8 w-28 rounded-full bg-rouge-tint wd-skeleton-shimmer mt-2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
