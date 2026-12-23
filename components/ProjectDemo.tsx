"use client";
import { useEffect, useState } from "react";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { getSectionTitle, getVisibleSections, type SectionKey } from "@/lib/data";
import type { ProjectShowcase } from "@/types/portfolio";

const STAGE_MS = 420;

/** Scripted questions and answers that walk through the project's stages. */
export default function ProjectDemo({ demo, demoStages }: Pick<ProjectShowcase, "demo" | "demoStages">) {
  const data = usePortfolioData();
  const reduceMotion = usePrefersReducedMotion();
  const [picked, setPicked] = useState(0);
  /** How many stages have been reached; the answer comes with the last one. */
  const [reached, setReached] = useState(demoStages.length);
  const answered = reached >= demoStages.length;
  const { answer, source } = demo[picked];
  const sourceSection = getVisibleSections(data).find((key): key is SectionKey => key === source);

  useEffect(() => {
    if (answered) return;
    const timer = setTimeout(() => setReached(reached + 1), STAGE_MS);
    return () => clearTimeout(timer);
  }, [answered, reached]);

  return (
    <div className="rounded-xl border border-line bg-chrome p-[clamp(16px,2.4vw,24px)] leading-normal">
      <h4 className="mb-3 text-lg font-semibold leading-snug text-head">Ask it about me</h4>
      <div className="flex flex-wrap gap-2">
        {demo.map(({ question }, i) => (
          <button
            key={question}
            type="button"
            aria-pressed={i === picked}
            // The tour asks the second question, as the first one is already answered.
            data-tour={i === Math.min(1, demo.length - 1) ? "question" : undefined}
            onClick={() => {
              setPicked(i);
              setReached(reduceMotion ? demoStages.length : 1);
            }}
            className="chip py-2 text-left font-sans text-[15px]"
          >
            {question}
          </button>
        ))}
      </div>
      {demoStages.length > 0 && (
        <ol aria-label="Steps" className="mt-5 flex gap-1.5">
          {demoStages.map((stage, i) => (
            <li key={stage} data-on={i < reached} className="stage min-w-0 flex-1">
              {stage}
            </li>
          ))}
        </ol>
      )}
      <div aria-live="polite" className="min-h-[140px] pt-[18px]">
        {answered ? (
          <div key={picked} className="pop">
            <p className="text-head">{answer}</p>
            {sourceSection && (
              <p className="mt-2 text-[15px]">
                Source: <a href={`#${sourceSection}`}>{getSectionTitle(data, sourceSection)}</a>
              </p>
            )}
          </div>
        ) : (
          <p className="text-muted">Looking through this page</p>
        )}
      </div>
      <p className="mt-3.5 text-sm text-muted">
        A scripted sample that uses this page as its document.
      </p>
    </div>
  );
}
