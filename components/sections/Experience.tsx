"use client";
import { ArrowUpRight, Calendar, MapPin } from "lucide-react";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import type { ExperienceEntry } from "@/lib/data";
import CompanyLogo from "@/components/CompanyLogo";
import { MacOSCard } from "@/components/MacOSElements";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import type { SectionProps } from "@/app/page";

/** Results worth spotting at a glance: 70%, 1000ms, 10K+, 20+, 3x. */
const METRIC = /(\d[\d,.]*(?:\s?%|\s?ms\b|[KMB]\b|x\b|\+)\+?)/;

/** Bolds the metrics in a highlight so results stand out when skimming. */
function Highlight({ text }: { text: string }) {
  return text.split(METRIC).map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-foreground">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

function ExperienceCard({ job }: { job: ExperienceEntry }) {
  return (
    <MacOSCard>
      <div className="p-5 sm:p-7">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:justify-between">
          <div className="flex gap-4">
            <CompanyLogo src={job.companyLogo} company={job.company} size={48} />
            <div>
              <h3 className="text-xl font-semibold leading-tight text-foreground sm:text-2xl">
                {job.role}
              </h3>
              {job.companyWebsite ? (
                <a
                  href={job.companyWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block font-medium text-accent hover:underline"
                >
                  {job.company}
                  <ArrowUpRight size={16} aria-hidden className="ml-1 inline align-[-0.15em]" />
                </a>
              ) : (
                <p className="mt-1 font-medium text-accent">{job.company}</p>
              )}
            </div>
          </div>
          <div className="space-y-1 text-[15px] text-muted sm:shrink-0">
            {job.period && (
              <p className="flex items-center gap-2 sm:justify-end">
                <Calendar size={14} aria-hidden /> {job.period}
              </p>
            )}
            {job.location && (
              <p className="flex items-center gap-2 sm:justify-end">
                <MapPin size={14} aria-hidden /> {job.location}
              </p>
            )}
          </div>
        </div>
        {job.highlights.length > 0 && (
          <ul className="space-y-3">
            {job.highlights.map((highlight, i) => (
              <li
                key={i}
                className="relative text-pretty pl-5 leading-relaxed text-muted before:absolute before:left-0 before:top-[0.65em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-accent"
              >
                <Highlight text={highlight} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </MacOSCard>
  );
}

export default function Experience({ sectionIndex }: SectionProps) {
  const { experience } = usePortfolioData();

  return (
    <section id="experience" className="px-gutter py-16">
      <SectionHeading
        index={sectionIndex}
        title="Experience"
        blurb="Where I've shipped production backend systems."
      />

      {/* Timeline — the rail is dropped on phones to give the text its full width. */}
      <ol className="space-y-6 sm:space-y-0">
        {Object.entries(experience).map(([id, job]) => (
          <li
            key={id}
            className="relative before:absolute before:bottom-0 before:left-[5px] before:top-3 before:w-px before:bg-line after:absolute after:left-0 after:top-3 after:h-[11px] after:w-[11px] after:rounded-full after:bg-accent max-sm:before:hidden max-sm:after:hidden sm:pb-8 sm:pl-9 sm:last:pb-0"
          >
            <Reveal>
              <ExperienceCard job={job} />
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
