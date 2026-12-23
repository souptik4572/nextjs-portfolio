"use client";
import { useEffect, useRef, useState } from "react";
import CompanyLogo from "@/components/CompanyLogo";
import SectionHeading from "@/components/SectionHeading";
import WindowBar from "@/components/WindowBar";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { useSeen } from "@/hooks/useSeen";
import type { SectionProps } from "@/app/page";
import type { ExperienceEntry } from "@/lib/data";
import { getSectionTitle } from "@/lib/data";
import type { Comparison } from "@/types/portfolio";

/** Results worth spotting at a glance: 70%, 1000ms, 10K+, 20+, 3x. */
const METRIC = /(\d[\d,.]*(?:\s?%|\s?ms\b|[KMB]\b|x\b|\+)\+?)/;

/** Bolds the metrics in a highlight so results stand out when skimming. */
function Highlight({ text }: { text: string }) {
  return text.split(METRIC).map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-head">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

function EngineeringDetail({ children }: { children: string }) {
  return <p className="pop mt-2.5 font-mono text-sm leading-relaxed text-accent">{children}</p>;
}

/** A bar that is drawn in proportion to the time it stands for. */
function Bar({ percent, animate, className }: { percent: number; animate: boolean; className: string }) {
  return (
    <span
      className={`block h-[26px] origin-left rounded-md ${className}`}
      style={{
        width: `${percent}%`,
        animation: animate ? `grow-x ${percent * 20}ms linear` : undefined,
      }}
    />
  );
}

/** Before-and-after bars. They race when they come into view and whenever one is picked. */
function Comparisons({ comparisons }: { comparisons: Comparison[] }) {
  const bars = useRef<HTMLDivElement>(null);
  const seen = useSeen(bars);
  const [picked, setPicked] = useState(0);
  const [race, setRace] = useState(0);
  const { percent, note } = comparisons[picked];

  useEffect(() => {
    if (seen) setRace((count) => count + 1);
  }, [seen]);

  return (
    <div className="mt-8 rounded-xl border border-line bg-chrome p-[clamp(16px,2.6vw,26px)]">
      <div className="flex flex-wrap items-center gap-2.5">
        <h4 className="mr-auto text-lg font-semibold leading-snug text-head">See the difference</h4>
        {comparisons.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === picked}
            data-tour={i === 0 ? "replay" : undefined}
            onClick={() => {
              setPicked(i);
              setRace(race + 1);
            }}
            className="chip"
          >
            {label}
          </button>
        ))}
      </div>
      <div ref={bars} aria-hidden data-tour="comparison" className="mt-5">
        {/* A new key restarts the race. */}
        <div
          key={race}
          className="grid grid-cols-[58px_minmax(0,1fr)] items-center gap-3 text-[15px]"
        >
          <span className="text-muted">Before</span>
          <Bar percent={100} animate={race > 0} className="bg-rest" />
          <span className="text-head">After</span>
          <Bar percent={percent} animate={race > 0} className="bg-fill" />
        </div>
      </div>
      <p aria-live="polite" className="mt-4 text-[15px] text-muted">
        Bar length is time taken. {note}
      </p>
    </div>
  );
}

function Job({ job, showDetail }: { job: ExperienceEntry; showDetail: boolean }) {
  const { summary, detail, comparisons, outcomes } = job.story;
  const hasStory = summary !== "" || outcomes.length > 0;

  return (
    <article className="window reveal">
      <WindowBar title={job.company.split(" ")[0].toLowerCase()} />
      <div className="p-[clamp(20px,3.4vw,36px)]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <CompanyLogo src={job.companyLogo} company={job.company} size={48} />
          <div className="min-w-0 flex-1 desk:min-w-[260px]">
            <h3 className="text-2xl font-bold leading-tight tracking-[-0.01em] text-head">
              {job.role}
            </h3>
            <p className="mt-0.5 font-semibold text-accent">
              {job.companyWebsite ? (
                <a href={job.companyWebsite} target="_blank" rel="noopener noreferrer">
                  {job.company}
                </a>
              ) : (
                job.company
              )}
            </p>
          </div>
          <p className="text-[15px] leading-normal text-muted max-desk:basis-full desk:text-right">
            {job.period}
            {job.period && job.location && <br />}
            {job.location}
          </p>
        </div>

        {summary && <p className="mt-[22px] max-w-[700px] text-pretty">{summary}</p>}
        {showDetail && detail && <EngineeringDetail>{detail}</EngineeringDetail>}

        {comparisons.length > 0 && <Comparisons comparisons={comparisons} />}

        {outcomes.length > 0 && (
          <ul className="mt-9 grid gap-6 desk:grid-cols-2 desk:gap-x-12 desk:gap-y-9">
            {outcomes.map((outcome) => (
              <li key={outcome.title}>
                <h4 className="mb-2 text-[19px] font-semibold leading-snug text-head">
                  {outcome.title}
                </h4>
                <p className="text-pretty">{outcome.text}</p>
                {showDetail && outcome.detail && (
                  <EngineeringDetail>{outcome.detail}</EngineeringDetail>
                )}
              </li>
            ))}
          </ul>
        )}

        {/* Jobs without a story show their highlights, which the terminal lists for every job. */}
        {!hasStory && job.highlights.length > 0 && (
          <ul className="mt-[22px] max-w-[820px] space-y-3">
            {job.highlights.map((highlight, i) => (
              <li
                key={i}
                className="relative text-pretty pl-5 before:absolute before:left-0 before:top-[0.65em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-accent"
              >
                <Highlight text={highlight} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

export default function Experience({ section, index }: SectionProps) {
  const data = usePortfolioData();
  const [showDetail, setShowDetail] = useState(false);
  const jobs = Object.entries(data.experience);
  const hasDetail = jobs.some(
    ([, { story }]) => story.detail || story.outcomes.some((outcome) => outcome.detail),
  );

  return (
    <section id={section} className="wrap pb-section">
      <SectionHeading index={index} title={getSectionTitle(data, section)}>
        {hasDetail && (
          <button
            type="button"
            data-tour="detail"
            data-on={showDetail}
            onClick={() => setShowDetail(!showDetail)}
            className="chip desk:ml-auto"
          >
            {showDetail ? "Hide" : "Show"} engineering detail
          </button>
        )}
      </SectionHeading>

      <div className="relative pl-[clamp(18px,3vw,36px)]">
        <span aria-hidden className="absolute inset-y-0 left-0 w-0.5 bg-line" />
        <span aria-hidden className="spine" />
        <ol className="flex flex-col gap-10">
          {jobs.map(([id, job]) => (
            <li key={id}>
              <Job job={job} showDetail={showDetail} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
