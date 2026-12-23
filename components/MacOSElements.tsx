/** Decorative macOS window buttons (red, yellow, green). */
export function TrafficLights() {
  return (
    <span aria-hidden className="flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-full bg-red-500/80" />
      <span className="h-2 w-2 rounded-full bg-yellow-500/80" />
      <span className="h-2 w-2 rounded-full bg-green-500/80" />
    </span>
  );
}

/** Title bar shared by every window-styled element. */
export function WindowChrome({ title }: { title?: string }) {
  return (
    <div className="relative flex items-center border-b border-line bg-panel px-4 py-2.5">
      <TrafficLights />
      {title && (
        <span className="absolute left-1/2 -translate-x-1/2 font-mono text-xs text-subtle">
          {title}
        </span>
      )}
    </div>
  );
}

/** Card with a window title bar. */
export function MacOSCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`macos-shadow overflow-hidden rounded-xl border border-line bg-surface transition-colors duration-300 hover:border-accent/50 ${className}`}
    >
      <WindowChrome />
      {children}
    </div>
  );
}

/**
 * Window holding a two-column grid of cells split by hairlines. Works for any
 * number of cells: an odd one out fills the last row.
 */
export function WindowGrid({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="macos-shadow overflow-hidden rounded-2xl border border-line">
      <WindowChrome title={title} />
      <div className="grid gap-px bg-line sm:grid-cols-2 [&>*]:bg-surface sm:[&>:last-child:nth-child(odd)]:col-span-2">
        {children}
      </div>
    </div>
  );
}
