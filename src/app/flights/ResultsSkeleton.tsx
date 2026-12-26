export function ResultsSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Searching live fares</span>
      <div
        aria-hidden="true"
        className="grid animate-pulse gap-7 lg:grid-cols-[17rem_minmax(0,1fr)]"
      >
        <div className="hidden space-y-5 lg:block">
          <div className="h-6 w-24 rounded bg-ink/8" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
            <div key={item} className="h-5 rounded bg-ink/6" />
          ))}
        </div>
        <div className="space-y-3">
          <div className="h-16 rounded-xl border border-ink/12" />
          <div className="h-[4.5rem] rounded-xl bg-ink/8" />
          {[0, 1, 2, 3, 4].map((item) => (
            <div key={item} className="rounded-xl border border-ink/12">
              <div className="flex items-center gap-6 p-5">
                <div className="size-13 shrink-0 rounded bg-ink/8" />
                <div className="h-5 flex-1 rounded bg-ink/8" />
                <div className="h-10 w-28 rounded-lg bg-ink/8" />
              </div>
              <div className="h-9 rounded-b-xl bg-paper" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
