"use client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { ProjectCard } from "@/components/ProjectCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import ScrollToTop from "@/components/ScrollToTop";

export default function ProjectsPage() {
  const projects = Object.entries(usePortfolioData().projects);

  return (
    <>
      <Navbar />

      <main className="mx-auto min-h-screen max-w-6xl px-gutter pb-16 pt-24 sm:pt-28">
        <Link
          href="/#projects"
          className="group inline-flex min-h-10 items-center gap-2 text-muted transition-colors hover:text-accent"
        >
          <ArrowLeft
            size={16}
            aria-hidden
            className="transition-transform duration-200 group-hover:-translate-x-1"
          />
          Back to portfolio
        </Link>

        <div className="mb-8 mt-6 border-b border-line pb-5 sm:mb-10">
          <h1 className="text-4xl font-semibold text-foreground md:text-5xl">
            <span aria-hidden className="mr-3 font-mono text-2xl font-normal text-accent">
              ./
            </span>
            All Projects
          </h1>
          <p className="mt-3 text-muted">
            {projects.length} project{projects.length !== 1 ? "s" : ""} in total
          </p>
        </div>

        <ul className="grid gap-5 md:grid-cols-2 lg:gap-6">
          {projects.map(([id, project], i) => (
            <li key={id}>
              <Reveal delay={(i % 2) * 0.08} className="h-full">
                <ProjectCard project={project} />
              </Reveal>
            </li>
          ))}
        </ul>
      </main>

      <Footer />
      <ScrollToTop />
    </>
  );
}
