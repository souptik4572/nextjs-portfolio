"use client";
import { Trophy } from "lucide-react";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { WindowGrid } from "@/components/MacOSElements";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import type { SectionProps } from "@/app/page";

export default function Achievements({ sectionIndex }: SectionProps) {
  const { achievements } = usePortfolioData();

  return (
    <section id="achievements" className="px-gutter py-16">
      <SectionHeading
        index={sectionIndex}
        title="Achievements"
        blurb="Recognitions and selections from outside the day job."
      />

      <Reveal>
        <WindowGrid title="~/achievements">
          {Object.entries(achievements).map(([id, achievement]) => (
            <div key={id} className="p-5 sm:p-7">
              <p className="mb-3 flex items-center gap-2 font-mono text-sm text-accent">
                <Trophy size={14} aria-hidden className="shrink-0" />
                {achievement.date}
              </p>
              <h3 className="mb-2 text-xl font-medium text-foreground">{achievement.title}</h3>
              <p className="max-w-prose text-pretty leading-relaxed text-muted">
                {achievement.description}
              </p>
            </div>
          ))}
        </WindowGrid>
      </Reveal>
    </section>
  );
}
