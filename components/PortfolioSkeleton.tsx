/** Pulsing placeholder shaped like the home page, shown while its data loads. */
export default function PortfolioSkeleton() {
  const bar = "rounded-md bg-line";

  return (
    <div role="status" className="mx-auto max-w-6xl animate-pulse px-gutter pb-16 pt-28">
      <span className="sr-only">Loading portfolio…</span>

      {/* Hero */}
      <div className="flex min-h-[70svh] flex-col justify-center gap-5">
        <div className={`${bar} h-8 w-40 rounded-full`} />
        <div className={`${bar} h-14 w-4/5 max-w-xl sm:h-20`} />
        <div className={`${bar} h-9 w-3/5 max-w-md`} />
        <div className="max-w-2xl space-y-2.5 pt-1">
          <div className={`${bar} h-4 w-full`} />
          <div className={`${bar} h-4 w-11/12`} />
          <div className={`${bar} h-4 w-3/4`} />
        </div>
        <div className="flex gap-3 pt-2">
          <div className={`${bar} h-12 w-36`} />
          <div className={`${bar} h-12 w-32`} />
        </div>
      </div>

      {/* First sections */}
      {[1, 2].map((section) => (
        <div key={section} className="py-16">
          <div className={`${bar} mb-10 h-10 w-56`} />
          <div className="space-y-6">
            {[1, 2].map((card) => (
              <div key={card} className="space-y-3 rounded-xl border border-line p-6">
                <div className={`${bar} h-6 w-48`} />
                <div className={`${bar} h-4 w-64 max-w-full`} />
                <div className={`${bar} h-4 w-full`} />
                <div className={`${bar} h-4 w-11/12`} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
