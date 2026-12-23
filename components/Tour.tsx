"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { guideTo, hideGuide, pressGuide } from "@/lib/siteMotion";
import { getTourStops, STOP_MS } from "@/lib/tour";
import { endTour, useTour } from "@/store/tourStore";

/** The guide needs a moment to arrive before it presses anything. */
const PRESS_DELAY_MS = 1500;

export function GuidePointer({ size }: { size: number }) {
  return (
    <svg width={size} height={(size * 24) / 22} viewBox="0 0 22 24" className="block">
      <path
        d="M2 1.5l17.5 9.2-8 2.1-4.2 7.6z"
        strokeLinejoin="round"
        className="fill-fill stroke-[1.5px] [stroke:var(--bg)]"
      />
    </svg>
  );
}

/**
 * A guided look at the page: a pointer moves from stop to stop, scrolls each one into
 * view and presses the real controls. Runs while `useTour` has a stop.
 */
export default function Tour() {
  const data = usePortfolioData();
  const reduceMotion = usePrefersReducedMotion();
  const stops = getTourStops(data);
  const index = useTour((state) => state.stop);
  const [paused, setPaused] = useState(false);
  const endButton = useRef<HTMLButtonElement>(null);
  const stop = index === null ? undefined : stops[index];
  const isLast = index === stops.length - 1;
  const running = stop !== undefined;

  const next = useCallback(
    () => useTour.setState(({ stop: at }) => ({ stop: at === null ? null : at + 1 })),
    [],
  );

  // Where the guide is, and what it does there.
  useEffect(() => {
    if (!stop) return;
    const target = document.querySelector(stop.target);
    if (!target) return;
    target.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
    guideTo(target, stop.at, {
      from: document.querySelector(".guide-idle"),
      above: Boolean(stop.above),
    });
    const { press } = stop;
    if (!press) return;
    const timer = setTimeout(() => {
      pressGuide();
      document.querySelector<HTMLElement>(press)?.click();
    }, PRESS_DELAY_MS);
    return () => clearTimeout(timer);
    // The stops are rebuilt on every render; the index is what identifies one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, reduceMotion]);

  // Moves on by itself, unless paused, on the last stop, or for visitors who prefer less motion.
  useEffect(() => {
    if (!running || paused || isLast || reduceMotion) return;
    const timer = setTimeout(next, STOP_MS);
    return () => clearTimeout(timer);
  }, [index, running, paused, isLast, reduceMotion, next]);

  // Taking over with the wheel, a finger or Escape ends it.
  useEffect(() => {
    if (!running) return;
    setPaused(false);
    endButton.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && endTour();
    window.addEventListener("wheel", endTour, { passive: true });
    window.addEventListener("touchmove", endTour, { passive: true });
    document.addEventListener("keydown", onKeyDown);
    return () => {
      hideGuide();
      window.removeEventListener("wheel", endTour);
      window.removeEventListener("touchmove", endTour);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [running]);

  // "Next" is gone on the last stop, and the keyboard focus with it.
  useEffect(() => {
    if (running && isLast) endButton.current?.focus({ preventScroll: true });
  }, [running, isLast]);

  // Leaving the page ends it too.
  useEffect(() => endTour, []);

  return (
    <>
      <div aria-hidden data-guide className="guide">
        <GuidePointer size={26} />
        <b>{stop?.text}</b>
      </div>
      {stop && (
        <div role="region" aria-label="Guided tour" className="tour-bar">
          <p role="status" className="sr-only">
            {stop.text}
          </p>
          <span className="whitespace-nowrap pl-3.5 pr-2.5 font-mono text-sm font-medium text-muted">
            {index! + 1} of {stops.length}
          </span>
          {!isLast && !reduceMotion && (
            <button type="button" onClick={() => setPaused(!paused)} className="chip">
              {paused ? "Resume" : "Pause"}
            </button>
          )}
          {!isLast && (
            <button type="button" onClick={next} className="chip">
              Next
            </button>
          )}
          <button ref={endButton} type="button" onClick={endTour} className="chip">
            {isLast ? "Done" : "End tour"}
          </button>
        </div>
      )}
    </>
  );
}
