"use client";
import { GraduationCap } from "lucide-react";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { WindowGrid } from "@/components/MacOSElements";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import type { SectionProps } from "@/app/page";

/** Adds the "GPA" label unless the stored grade already names its scale ("9.35 CGPA", "85%"). */
const formatGrade = (grade: string) => (/^[\d./\s]+$/.test(grade) ? `GPA ${grade}` : grade);

export default function Education({ sectionIndex }: SectionProps) {
  const { education } = usePortfolioData();

  return (
    <section id="education" className="px-gutter py-16">
      <SectionHeading index={sectionIndex} title="Education" blurb="Academic foundation." />

      <Reveal>
        <WindowGrid title="~/education">
          {Object.entries(education).map(([id, entry]) => (
            <div key={id} className="p-5 sm:p-7">
              <p className="mb-3 flex items-center gap-2 font-mono text-sm text-accent">
                <GraduationCap size={16} aria-hidden className="shrink-0" />
                {entry.period}
              </p>
              <h3 className="text-pretty text-xl font-medium text-foreground">{entry.degree}</h3>
              <p className="mt-1.5 leading-relaxed text-muted">{entry.institution}</p>
              {entry.gpa && (
                <p className="mt-4 inline-block rounded-md border border-line bg-panel px-2.5 py-1 font-mono text-sm text-muted">
                  {formatGrade(entry.gpa)}
                </p>
              )}
            </div>
          ))}
        </WindowGrid>
      </Reveal>
    </section>
  );
}
