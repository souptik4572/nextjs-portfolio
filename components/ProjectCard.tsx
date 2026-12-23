import Link from "next/link";
import ProjectPreview from "@/components/ProjectPreview";
import WindowBar from "@/components/WindowBar";
import type { ProjectEntry } from "@/lib/data";
import { caseStudyPath, KEY_TECH_COUNT, shortTitle, slugify } from "@/lib/projects";

/** One item in a list of projects. `brief` cards have a drawing and shorter text. */
export default function ProjectCard({
  project,
  brief = false,
}: {
  project: ProjectEntry;
  brief?: boolean;
}) {
  const { title, description, tech, github, live, showcase } = project;
  const name = shortTitle(title);
  const caseStudy = caseStudyPath(project);

  return (
    <li className="window tilt reveal flex flex-col">
      <WindowBar title={slugify(name)} />
      {brief && <ProjectPreview kind={showcase.preview} />}
      <div className="flex flex-1 flex-col p-[22px]">
        <h3 className="text-[21px] font-bold leading-snug text-head">{brief ? name : title}</h3>
        <p className="mb-4 mt-2 text-pretty text-base">
          {(brief && showcase.summary) || description}
        </p>
        <p className="mt-auto font-mono text-[13px] leading-relaxed text-muted">
          {(brief ? tech.slice(0, KEY_TECH_COUNT) : tech).join(", ")}
        </p>
        <p className="mt-2 flex flex-wrap gap-x-5 text-base font-semibold">
          {caseStudy && (
            <Link href={caseStudy} className="py-2">
              {name} case study
            </Link>
          )}
          {live && (
            <a href={live} target="_blank" rel="noopener noreferrer" className="py-2">
              {name} demo
            </a>
          )}
          {github && (
            <a href={github} target="_blank" rel="noopener noreferrer" className="py-2">
              {name} code
            </a>
          )}
        </p>
      </div>
    </li>
  );
}
