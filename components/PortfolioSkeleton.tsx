/** Placeholder shaped like the home page, shown while its data loads. */
export default function PortfolioSkeleton() {
  const bar = "rounded-md bg-line";

  return (
    <div role="status" className="site">
      <div aria-hidden className="site-backdrop" />
      <span className="sr-only">Loading portfolio…</span>
      <div className="wrap animate-pulse pt-[clamp(120px,12vw,170px)]">
        <div className={`${bar} h-[clamp(50px,9.2vw,112px)] w-4/5`} />
        <div className="mt-[clamp(28px,4vw,48px)] grid gap-10 desk:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] desk:gap-14">
          <div>
            <div className={`${bar} h-10 w-3/5`} />
            <div className={`${bar} mt-6 h-4`} />
            <div className={`${bar} mt-3 h-4 w-11/12`} />
            <div className={`${bar} mt-3 h-4 w-3/4`} />
            <div className="mt-9 flex gap-3">
              <div className={`${bar} h-[52px] w-36`} />
              <div className={`${bar} h-[52px] w-36`} />
            </div>
          </div>
          <div className="window h-[452px]" />
        </div>
      </div>
    </div>
  );
}
