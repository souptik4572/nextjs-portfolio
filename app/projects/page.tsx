import type { Metadata } from "next";
import Breadcrumb from "@/components/Breadcrumb";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ProjectCard from "@/components/ProjectCard";
import SiteShell from "@/components/SiteShell";
import { getPortfolioData } from "@/lib/getPortfolioData";

export async function generateMetadata(): Promise<Metadata> {
  const { personal } = await getPortfolioData();
  return { title: `Projects by ${personal.name}` };
}

export default async function ProjectsPage() {
  const projects = Object.entries((await getPortfolioData()).projects);

  return (
    <SiteShell>
      <Navbar />
      <main className="wrap min-h-[80vh] pb-section pt-[clamp(48px,7vw,88px)]">
        <Breadcrumb current="projects" />
        <h1 className="display enter mt-6 text-[clamp(44px,8vw,96px)] leading-none tracking-[-0.045em] [font-stretch:116%]">
          All projects
        </h1>
        <p data-quiet className="enter mb-[clamp(28px,4vw,48px)] mt-5 text-lg">
          {projects.length} {projects.length === 1 ? "project" : "projects"}, with everything each
          one is built with.
        </p>
        <ul className="grid gap-6 desk:grid-cols-2">
          {projects.map(([id, project]) => (
            <ProjectCard key={id} project={project} />
          ))}
        </ul>
      </main>
      <Footer />
    </SiteShell>
  );
}
