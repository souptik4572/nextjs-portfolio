"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView } from "framer-motion";
import Reveal from "@/components/Reveal";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { DEFAULT_IMPACT_STATS } from "@/lib/data";

const COUNT_SECONDS = 1.6;

/**
 * Splits "1,250" or "10K" into the number to count to, a formatter that keeps the
 * same decimals and grouping, and any trailing text. Null if it isn't a number.
 */
function parseValue(value: string) {
  const match = value.trim().match(/^(\d[\d,]*(?:\.(\d+))?)(.*)$/);
  if (!match) return null;
  const [, digits, decimals = "", trailing] = match;
  const format = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals.length,
    maximumFractionDigits: decimals.length,
    useGrouping: digits.includes(","),
  });
  return {
    target: Number(digits.replace(/,/g, "")),
    show: (current: number) => `${format.format(current)}${trailing}`,
  };
}

/**
 * Counts up to `value` when it scrolls into view. The real value is what the
 * server renders and what assistive tech reads, so it never depends on the animation.
 */
function Counter({ value }: { value: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduceMotion = usePrefersReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const parsed = parseValue(value);
    if (!parsed || reduceMotion) {
      setDisplay(value);
      return;
    }
    setDisplay(parsed.show(0));
    if (!inView) return;

    const count = animate(0, parsed.target, {
      duration: COUNT_SECONDS,
      ease: "easeOut",
      onUpdate: (current) => setDisplay(parsed.show(current)),
      onComplete: () => setDisplay(value),
    });
    return () => count.stop();
  }, [value, inView, reduceMotion]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden className="tabular-nums">
        {display}
      </span>
    </>
  );
}

export default function ImpactStrip() {
  const data = usePortfolioData();

  // Use admin-configured stats when present; otherwise the design's starter set.
  const stats = data.impact ? Object.values(data.impact) : DEFAULT_IMPACT_STATS;
  // Three fit side by side on tablets; other counts stay in pairs until a full row fits.
  const cellWidth = stats.length === 3 ? "sm:min-w-[10rem]" : "lg:min-w-[11rem]";

  return (
    <section id="impact" aria-label="Selected impact" className="px-gutter pb-16">
      <Reveal>
        <p aria-hidden className="mb-4 font-mono text-sm text-subtle">
          {"// selected impact"}
        </p>

        {/* Bordered cells — 1px gaps over the container background form the dividers. */}
        <ul className="flex flex-wrap gap-px overflow-hidden rounded-2xl border border-line bg-line">
          {stats.map((stat, i) => (
            <li
              key={`${stat.label}-${i}`}
              className={`min-w-[45%] flex-1 bg-surface p-5 sm:p-6 ${cellWidth}`}
            >
              <p className="flex items-baseline gap-0.5">
                <span className="font-heading text-4xl font-semibold leading-none tracking-tight text-foreground sm:text-5xl">
                  <Counter value={stat.value} />
                </span>
                {stat.suffix && (
                  <span className="font-mono text-lg font-medium leading-none text-accent sm:text-xl">
                    {stat.suffix}
                  </span>
                )}
              </p>
              <p className="mt-3 text-pretty text-sm leading-snug text-muted sm:text-base sm:leading-snug">
                {stat.label}
              </p>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
