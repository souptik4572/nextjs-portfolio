"use client";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { WindowGrid } from "@/components/MacOSElements";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import type { SectionProps } from "@/app/page";

export default function Skills({ sectionIndex }: SectionProps) {
  const { skills } = usePortfolioData();

  return (
    <section id="skills" className="px-gutter py-16">
      <SectionHeading
        index={sectionIndex}
        title="Skills"
        blurb="The stack I reach for, grouped by layer."
      />

      <Reveal>
        <WindowGrid title="~/skills">
          {Object.entries(skills).map(([id, group], i) => (
            <div key={id} className="p-5 sm:p-7">
              <h3 className="mb-4 flex items-baseline gap-2.5 text-lg font-medium text-foreground">
                <span aria-hidden className="font-mono text-sm text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {group.category}
              </h3>
              <ul className="flex flex-wrap gap-2">
                {group.items.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-md border border-accent/20 bg-accent/5 px-3 py-1.5 font-mono text-sm text-foreground"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </WindowGrid>
      </Reveal>
    </section>
  );
}
