"use client";
import { useMemo, useState } from "react";
import SectionHeading from "@/components/SectionHeading";
import WindowBar from "@/components/WindowBar";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import type { SectionProps } from "@/app/page";
import { getSectionTitle } from "@/lib/data";
import { describeSkillUse } from "@/lib/skills";

export default function Skills({ section, index }: SectionProps) {
  const data = usePortfolioData();
  const groups = Object.entries(data.skills);
  /** What the experience and projects say about each skill, for those they mention. */
  const uses = useMemo(
    () =>
      new Map(
        Object.values(data.skills)
          .flatMap((group) => group.items)
          .flatMap((skill): [string, string][] => {
            const use = describeSkillUse(data, skill);
            return use ? [[skill, use]] : [];
          }),
      ),
    [data],
  );
  const [picked, setPicked] = useState(() => {
    const used = [...uses];
    return (used.find(([, use]) => use.startsWith("Used at")) ?? used[0])?.[0];
  });

  return (
    <section id={section} className="wrap pb-section">
      <SectionHeading
        index={index}
        title={getSectionTitle(data, section)}
        blurb={picked && "Select an outlined skill to see where I used it."}
      />
      <div className="window reveal">
        <WindowBar title="~/skills" />
        <div className="cells">
          {groups.map(([id, group]) => (
            <div key={id} className="min-w-full p-[18px] desk:min-w-[45%] desk:p-6">
              <h3 className="mb-3.5 text-[17px] font-semibold leading-snug text-head">
                {group.category}
              </h3>
              <ul className="flex flex-wrap items-center gap-2">
                {group.items.map((skill) => (
                  <li key={skill}>
                    {uses.has(skill) ? (
                      <button
                        type="button"
                        aria-pressed={skill === picked}
                        onClick={() => setPicked(skill)}
                        className="chip"
                      >
                        {skill}
                      </button>
                    ) : (
                      <span className="inline-block px-2 py-2.5 font-mono text-sm font-medium">
                        {skill}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {/* On phones the card is taller than the screen, so the answer stays in view below. */}
        {picked && (
          <p
            role="status"
            className="border-t border-line bg-chrome px-[18px] py-[18px] text-base max-desk:sticky max-desk:bottom-[env(safe-area-inset-bottom,0px)] desk:px-6"
          >
            <strong className="font-mono text-[15px] font-semibold text-accent">{picked}</strong>{" "}
            {uses.get(picked)}
          </p>
        )}
      </div>
    </section>
  );
}
