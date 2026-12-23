"use client";
import { useEffect, useState } from "react";
import WindowBar from "@/components/WindowBar";
import type { CaseStudyStep } from "@/types/portfolio";

const STEP_MS = 2400;

/** The project's steps, one at a time: picked by hand or played in order. */
export default function CaseStudySteps({ steps }: { steps: CaseStudyStep[] }) {
  // Opens on the second step, which shows there is more than one to pick from.
  const [shown, setShown] = useState(Math.min(1, steps.length - 1));
  const [playing, setPlaying] = useState(false);
  const step = steps[shown];
  const isLast = shown === steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (isLast) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setShown(shown + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, shown, isLast]);

  return (
    <div className="window">
      <WindowBar title="step-by-step" />
      <div className="p-[clamp(18px,3vw,32px)]">
        <div className="mb-3.5 flex justify-end">
          <button
            type="button"
            onClick={() => {
              if (!playing) setShown(0);
              setPlaying(!playing);
            }}
            className="btn btn-fill px-[18px] py-2.5 text-base"
          >
            {playing ? "Stop" : "Play every step"}
          </button>
        </div>
        <div
          role="group"
          aria-label="Steps"
          className="grid grid-cols-[repeat(auto-fit,minmax(min(150px,100%),1fr))] gap-2.5"
        >
          {steps.map(({ name }, i) => (
            <button
              key={name}
              type="button"
              aria-pressed={i === shown}
              onClick={() => {
                setPlaying(false);
                setShown(i);
              }}
              className="chip min-h-[60px] text-[15px]"
            >
              {name}
            </button>
          ))}
        </div>
        <div aria-hidden className="mt-3.5 h-[3px] overflow-hidden rounded-sm bg-line">
          <div
            className="h-full origin-left bg-accent transition-transform duration-500"
            style={{ transform: `scaleX(${(shown + 1) / steps.length})` }}
          />
        </div>
        <div aria-live="polite" className="mt-6 min-h-[172px]">
          <h3 className="text-2xl font-semibold leading-snug text-head">{step.title || step.name}</h3>
          <p className="mt-2.5 max-w-[700px] text-pretty">{step.plain}</p>
          <p className="mt-3.5 max-w-[760px] font-mono text-[15px] leading-relaxed text-accent">
            {step.tech}
          </p>
        </div>
      </div>
    </div>
  );
}
