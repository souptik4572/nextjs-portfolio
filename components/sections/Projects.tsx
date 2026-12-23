"use client";
import Link from "next/link";
import ProjectCard from "@/components/ProjectCard";
import ProjectDemo from "@/components/ProjectDemo";
import ProjectPreview from "@/components/ProjectPreview";
import SectionHeading from "@/components/SectionHeading";
import WindowBar from "@/components/WindowBar";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import type { SectionProps } from "@/app/page";
import { getSectionTitle, type ProjectEntry } from "@/lib/data";
import {
  caseStudyPath,
  FEATURED_COUNT,
  KEY_TECH_COUNT,
  shortTitle,
  slugify,
} from "@/lib/projects";

/** The first project, at full width, with a demo to try when it has one. */
function LeadProject({ project }: { project: ProjectEntry }) {
  const { title, description, tech, github, live, showcase } = project;
  const name = shortTitle(title);
  const caseStudy = caseStudyPath(project);
  const secondary = caseStudy ? "btn-outline" : "btn-fill";
  const buttonSize = "px-[18px] py-2.5 text-base";

  return (
    <article className="window tilt reveal">
      <WindowBar title={slugify(name)} />
      <div className="grid items-center gap-7 p-[clamp(20px,4vw,44px)] desk:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] desk:gap-12">
        <div>
          <h3 className="display text-[clamp(30px,3.6vw,42px)]">{name}</h3>
          <p className="mt-3.5 text-pretty text-lg">{showcase.summary || description}</p>
          <p className="mt-3.5 font-mono text-sm leading-relaxed text-muted">
            {tech.slice(0, KEY_TECH_COUNT).join(", ")}
          </p>
          <div className="mt-[26px] flex flex-wrap gap-3">
            {caseStudy && (
              <Link href={caseStudy} className={`btn btn-fill ${buttonSize}`}>
                Read the case study
              </Link>
            )}
            {live && (
              <a
                href={live}
                target="_blank"
                rel="noopener noreferrer"
                className={`btn ${secondary} ${buttonSize}`}
              >
                Try it live
              </a>
            )}
            {github && (
              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                className={`btn btn-outline ${buttonSize}`}
              >
                View code
              </a>
            )}
          </div>
        </div>
        {showcase.demo.length > 0 ? (
          <ProjectDemo demo={showcase.demo} demoStages={showcase.demoStages} />
        ) : (
          <div className="overflow-hidden rounded-xl border border-b-0 border-line">
            <ProjectPreview kind={showcase.preview} />
          </div>
        )}
      </div>
    </article>
  );
}

export default function Projects({ section, index }: SectionProps) {
  const data = usePortfolioData();
  const projects = Object.entries(data.projects);
  const [[, lead], ...others] = projects.slice(0, FEATURED_COUNT);
  const allPublic = projects.every(([, project]) => project.github);

  return (
    <section id={section} className="wrap pb-section">
      <SectionHeading
        index={index}
        title={getSectionTitle(data, section)}
        blurb={`Things I built on my own time.${allPublic ? " All the code is public." : ""}`}
      />
      <LeadProject project={lead} />
      {others.length > 0 && (
        <ul className="swipe stagger mt-6 desk:grid desk:grid-cols-[repeat(auto-fit,minmax(240px,1fr))] desk:gap-6">
          {others.map(([id, project]) => (
            <ProjectCard key={id} project={project} brief />
          ))}
        </ul>
      )}
      {projects.length > FEATURED_COUNT && (
        <p className="mt-6 desk:mt-8">
          <Link href="/projects" className="btn btn-outline px-[18px] py-2.5 text-base">
            See all {projects.length} projects
          </Link>
        </p>
      )}
    </section>
  );
}
