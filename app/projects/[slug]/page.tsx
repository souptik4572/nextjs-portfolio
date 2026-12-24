import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/Breadcrumb";
import CaseStudySteps from "@/components/CaseStudySteps";
import Navbar from "@/components/Navbar";
import SiteShell from "@/components/SiteShell";
import { getPortfolioData } from "@/lib/getPortfolioData";
import { caseStudyPath, getCaseStudies, shortTitle, slugify } from "@/lib/projects";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const HEADING_CLASS = "display text-[clamp(28px,3.4vw,38px)] leading-[1.15] tracking-[-0.025em]";
const SECTION_CLASS = "pb-[clamp(56px,8vw,96px)]";
const COUNT_WORDS = ["", "One", "Two", "Three", "Four", "Five", "Six"];

async function getProject(params: PageProps["params"]) {
  const [data, { slug }] = await Promise.all([getPortfolioData(), params]);
  const project = getCaseStudies(data).find(
    (candidate) => caseStudyPath(candidate) === `/projects/${slug}`,
  );
  return { project, personal: data.personal };
}

/** Case studies known at build time. One added later is built on its first visit. */
export async function generateStaticParams() {
  return getCaseStudies(await getPortfolioData()).map(({ title }) => ({
    slug: slugify(shortTitle(title)),
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { project, personal } = await getProject(params);
  if (!project) notFound();
  return {
    title: `${shortTitle(project.title)} case study by ${personal.name}`,
    description: project.showcase.caseStudy.lead,
  };
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { project, personal } = await getProject(params);
  if (!project) notFound();

  const name = shortTitle(project.title);
  const { lead, stepsTitle, steps, decisions, stack } = project.showcase.caseStudy;

  return (
    <SiteShell>
      <Navbar />
      <main className="wrap text-lg leading-[1.65]">
        <div className="enter pb-[clamp(40px,5vw,64px)] pt-[clamp(48px,7vw,88px)]">
          <Breadcrumb
            parents={[{ label: "projects", href: "/projects" }]}
            current={slugify(name)}
          />
          <h1 className="display mt-6 text-[clamp(44px,8vw,96px)] leading-none tracking-[-0.045em] [font-stretch:116%] [overflow-wrap:anywhere]">
            {name}
          </h1>
          <p
            data-quiet
            className="mt-6 max-w-[760px] text-pretty text-[clamp(22px,2.6vw,30px)] font-medium leading-[1.35] tracking-[-0.015em] text-head"
          >
            {lead}
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-[17px] empty:hidden">
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-fill"
              >
                Try it live
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className={`btn ${project.live ? "btn-outline" : "btn-fill"}`}
              >
                View code on GitHub
              </a>
            )}
          </div>
        </div>

        {steps.length > 0 && (
          <section className={SECTION_CLASS}>
            <h2 data-quiet className={`${HEADING_CLASS} mb-7`}>
              {stepsTitle || "How it works"}
            </h2>
            <CaseStudySteps steps={steps} />
          </section>
        )}

        {decisions.length > 0 && (
          <section className={SECTION_CLASS}>
            <h2 className={`${HEADING_CLASS} mb-8`}>
              {COUNT_WORDS[decisions.length] ?? decisions.length}{" "}
              {decisions.length === 1 ? "decision" : "decisions"} that shaped it
            </h2>
            <ul className="stagger grid gap-[26px] desk:grid-cols-3 desk:gap-10">
              {decisions.map(({ title, text }) => (
                <li key={title} className="reveal">
                  <h3 className="text-[21px] font-semibold leading-snug text-head">{title}</h3>
                  <p className="mt-2.5 text-pretty text-[17px]">{text}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {stack.length > 0 && (
          <section className={SECTION_CLASS}>
            <h2 className={`${HEADING_CLASS} mb-3`}>What it is built with</h2>
            <dl className="divide-y divide-line">
              {stack.map(({ title, text }) => (
                <div key={title} className="flex flex-wrap gap-x-6 gap-y-0.5 py-[18px]">
                  <dt className="flex-[0_0_220px] font-semibold text-head">{title}</dt>
                  <dd className="flex-[1_1_300px]">{text}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </main>

      {personal.email && (
        <footer className="border-t border-line">
          <div className="wrap flex flex-wrap items-center justify-between gap-4 pb-11 pt-9">
            <p className="text-[22px] font-semibold text-head">Want to talk about it?</p>
            <a href={`mailto:${personal.email}`} className="btn btn-fill">
              Email {personal.name.split(" ")[0]}
            </a>
          </div>
        </footer>
      )}
    </SiteShell>
  );
}
