"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { ProjectCard } from "@/components/ProjectCard";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import type { SectionProps } from "@/app/page";

const FEATURED_COUNT = 4;

export default function Projects({ sectionIndex }: SectionProps) {
  const projects = Object.entries(usePortfolioData().projects);

  return (
    <section id="projects" className="px-gutter py-16">
      <SectionHeading
        index={sectionIndex}
        title="Projects"
        blurb="A selection of work I'm proud of."
      />

      {/* Two columns; with an odd number of projects the first one leads at full width. */}
      <ul className="grid gap-5 md:grid-cols-2 lg:gap-6 md:[&>:first-child:nth-last-child(odd)]:col-span-2">
        {projects.slice(0, FEATURED_COUNT).map(([id, project], i) => (
          <li key={id}>
            <Reveal delay={(i % 2) * 0.08} className="h-full">
              <ProjectCard project={project} />
            </Reveal>
          </li>
        ))}
      </ul>

      {projects.length > FEATURED_COUNT && (
        <Reveal className="mt-8 flex justify-end">
          <Link
            href="/projects"
            className="group inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-5 font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent"
          >
            View all {projects.length} projects
            <ArrowRight
              size={16}
              aria-hidden
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>
        </Reveal>
      )}
    </section>
  );
}
