/** Title bar for anything with the `window` class. Its children sit on the right. */
export default function WindowBar({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="window-bar">
      <i />
      <i />
      <i />
      {/* Repeats what the content says, so it is only drawn, not announced. */}
      <span aria-hidden className="window-title">
        {title}
      </span>
      {children}
    </div>
  );
}
