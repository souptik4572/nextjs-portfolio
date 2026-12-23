import { ExternalLink, Github } from "lucide-react";
import type { ProjectEntry } from "@/lib/data";
import { MacOSCard } from "@/components/MacOSElements";

const LINK_CLASS =
  "inline-flex min-h-10 items-center gap-2 text-[15px] font-medium text-accent hover:underline";

export function ProjectCard({ project }: { project: ProjectEntry }) {
  return (
    <MacOSCard className="flex h-full flex-col">
      <div className="flex flex-1 flex-col p-5 sm:p-7">
        <h3 className="text-xl font-semibold leading-tight text-foreground sm:text-2xl">
          {project.title}
        </h3>
        <p className="mt-3 max-w-prose text-pretty leading-relaxed text-muted">
          {project.description}
        </p>

        {/* Pinned to the bottom so rows of cards line up. */}
        <div className="mt-auto pt-5">
          {project.tech.length > 0 && (
            <ul aria-label="Tech stack" className="flex flex-wrap gap-1.5">
              {project.tech.map((name) => (
                <li
                  key={name}
                  className="rounded-md border border-accent/20 bg-accent/5 px-2.5 py-1 text-sm font-medium text-foreground"
                >
                  {name}
                </li>
              ))}
            </ul>
          )}
          {(project.github || project.live) && (
            <div className="mt-3 flex flex-wrap gap-x-6">
              {project.live && (
                <a href={project.live} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
                  <ExternalLink size={16} aria-hidden /> Live demo
                  <span className="sr-only"> of {project.title}</span>
                </a>
              )}
              {project.github && (
                <a href={project.github} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
                  <Github size={16} aria-hidden /> Source code
                  <span className="sr-only"> for {project.title}</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </MacOSCard>
  );
}
