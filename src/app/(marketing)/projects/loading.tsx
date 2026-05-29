/**
 * Suspense fallback for the user's project list page. Triggers when the user
 * lands on /projects but the auth + DB query haven't resolved yet.
 */
export default function ProjectsLoading() {
  return (
    <main
      className="flex-1 mx-auto max-w-5xl w-full px-4 sm:px-6 py-8 sm:py-12"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="sr-only">載入專案列表中…</div>

      <div className="space-y-2 mb-8">
        <div className="h-7 w-44 rounded bg-line/70 wd-skeleton-shimmer" />
        <div className="h-4 w-72 max-w-full rounded bg-line-soft wd-skeleton-shimmer" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card-soft p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="h-5 w-40 rounded bg-line/70 wd-skeleton-shimmer" />
              <div className="h-5 w-16 rounded-full bg-rouge-tint wd-skeleton-shimmer" />
            </div>
            <div className="h-3 w-3/4 rounded bg-line-soft wd-skeleton-shimmer" />
            <div className="h-3 w-1/2 rounded bg-line-soft wd-skeleton-shimmer" />
            <div className="flex gap-2 pt-1">
              <div className="h-6 w-14 rounded-full bg-line-soft wd-skeleton-shimmer" />
              <div className="h-6 w-16 rounded-full bg-line-soft wd-skeleton-shimmer" />
              <div className="h-6 w-12 rounded-full bg-line-soft wd-skeleton-shimmer" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
