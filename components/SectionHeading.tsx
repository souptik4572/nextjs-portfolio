import Reveal from "@/components/Reveal";

interface SectionHeadingProps {
  /** 1-based section number; rendered as a zero-padded mono prefix (e.g. "02."). */
  index?: number;
  title: string;
  /** Muted descriptor shown in the right-hand column. */
  blurb?: string;
}

/**
 * Editorial section header — mono number + large title on the left, a muted
 * blurb pushed to the right (below the title on smaller screens), all over a
 * full-width divider.
 */
export default function SectionHeading({ index, title, blurb }: SectionHeadingProps) {
  return (
    <Reveal className="mb-8 flex flex-wrap items-baseline gap-x-4 gap-y-2 border-b border-line pb-5 sm:mb-10">
      {index !== undefined && (
        <span aria-hidden className="font-mono text-sm text-accent sm:text-base">
          {String(index).padStart(2, "0")}.
        </span>
      )}
      <h2 className="text-3xl font-semibold text-foreground md:text-4xl lg:text-5xl">
        {title}
      </h2>
      {blurb && (
        <p className="basis-full text-pretty leading-relaxed text-muted lg:ml-auto lg:max-w-sm lg:basis-auto">
          {blurb}
        </p>
      )}
    </Reveal>
  );
}
