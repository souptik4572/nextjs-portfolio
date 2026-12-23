"use client";
import SectionHeading from "@/components/SectionHeading";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import type { SectionProps } from "@/app/page";
import { getSectionTitle, getVisibleSections } from "@/lib/data";

interface Item {
  key: string;
  title: string;
  text: string;
  date: string;
  id?: string;
}

/** Adds the "GPA" label unless the stored grade already names its scale ("9.35 CGPA", "85%"). */
const formatGrade = (grade: string) => (/^[\d./\s]+$/.test(grade) ? `GPA ${grade}` : grade);

/** Education and awards share one section. Either can be hidden, leaving the other on its own. */
export default function Education({ section, index }: SectionProps) {
  const data = usePortfolioData();
  const visible = getVisibleSections(data);
  const degrees = visible.includes("education") ? Object.entries(data.education) : [];
  const awards = visible.includes("achievements") ? Object.entries(data.achievements) : [];

  const items: Item[] = [
    ...degrees.map(([key, { degree, institution, gpa, period }]) => ({
      key,
      title: degree || institution,
      text: [degree && institution, gpa && formatGrade(gpa)]
        .filter(Boolean)
        .map((part) => `${part}.`)
        .join(" "),
      date: period,
    })),
    ...awards.map(([key, { title, description, date }]) => ({
      key,
      title,
      text: description,
      date,
      // Links to the awards still land on them while they share the section.
      id: section !== "achievements" && key === awards[0][0] ? "achievements" : undefined,
    })),
  ];

  return (
    <section id={section} className="wrap pb-section">
      <SectionHeading index={index} title={getSectionTitle(data, section)} />
      <ul className="stagger grid gap-[26px] desk:grid-cols-3 desk:gap-10">
        {items.map(({ key, title, text, date, id }) => (
          <li key={key} id={id} data-anchor className="reveal">
            <h3 className="text-[21px] font-semibold leading-snug text-head">{title}</h3>
            {text && <p className="mt-2 text-pretty text-base">{text}</p>}
            {date && <p className="mt-1.5 text-[15px] text-muted">{date}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
