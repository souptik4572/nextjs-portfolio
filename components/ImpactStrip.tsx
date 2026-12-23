"use client";
import { useEffect, useRef, useState } from "react";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useSeen } from "@/hooks/useSeen";

const COUNT_MS = 1100;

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
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useSeen(ref);
  const reduceMotion = usePrefersReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const parsed = parseValue(value);
    if (!parsed || reduceMotion) {
      setDisplay(value);
      return;
    }
    setDisplay(parsed.show(0));
    if (!seen) return;

    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / COUNT_MS));
      setDisplay(progress === 1 ? value : parsed.show(parsed.target * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, seen, reduceMotion]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden>
        {display}
      </span>
    </>
  );
}

export default function ImpactStrip() {
  const { impact } = usePortfolioData();
  // Four fit in a row on wide screens; five or six look better as rows of three.
  const cellWidth =
    impact.length === 5 || impact.length === 6 ? "desk:min-w-[28%]" : "desk:min-w-[20%]";

  return (
    <section id="impact" aria-label="Results in numbers" className="wrap pb-section">
      <ul data-tour="results" className="cells overflow-hidden rounded-2xl border border-line">
        {impact.map(({ value, suffix, label }, i) => (
          <li
            key={`${label}-${i}`}
            className={`min-w-[45%] px-[18px] py-5 desk:px-6 desk:py-[26px] ${cellWidth}`}
          >
            <p className="display text-[clamp(32px,4.4vw,54px)] leading-none tabular-nums">
              <Counter value={value} />
              <span className="text-[0.55em] text-accent">{suffix}</span>
            </p>
            <p className="mt-3 text-pretty text-[15px] leading-[1.45] text-muted">{label}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
