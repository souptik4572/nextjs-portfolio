interface SectionHeadingProps {
  /** 1-based section number, drawn as "02." in front of the title. */
  index?: number;
  title: string;
  /** Muted line on the right; below the title on phones. */
  blurb?: string;
  /** A control on the right, for sections that have one. */
  children?: React.ReactNode;
}

export default function SectionHeading({ index, title, blurb, children }: SectionHeadingProps) {
  return (
    <div className="section-head reveal max-desk:mb-7">
      {index !== undefined && (
        <span aria-hidden className="font-mono text-base font-medium text-accent">
          {String(index).padStart(2, "0")}.
        </span>
      )}
      <h2 className="display text-[clamp(32px,4.4vw,48px)] max-desk:max-w-[calc(100%-56px)]">
        {title}
      </h2>
      {blurb && (
        <p className="basis-full text-[15px] leading-normal text-muted desk:ml-auto desk:max-w-[380px] desk:basis-auto">
          {blurb}
        </p>
      )}
      {children}
    </div>
  );
}
