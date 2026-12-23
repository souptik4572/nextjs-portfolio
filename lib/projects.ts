import type { PortfolioData, ProjectEntry } from "@/lib/data";

/** Projects shown on the home page; the rest are on /projects. The first one leads. */
export const FEATURED_COUNT = 4;
/** Technologies named on the home page; /projects lists them all. */
export const KEY_TECH_COUNT = 6;

/** "RAGfier (RAG as a Service)" → "RAGfier", for headings, links and file names. */
export function shortTitle(title: string): string {
	return title.replace(/\s*\([^()]*\)\s*$/, "") || title;
}

export function slugify(text: string): string {
	return text
		.normalize("NFKD")
		.replace(/\p{M}/gu, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");
}

/** Address of the project's own page. Only projects with a case study have one. */
export function caseStudyPath({ title, showcase }: ProjectEntry): string | undefined {
	const slug = slugify(shortTitle(title));
	return showcase.caseStudy.lead && slug ? `/projects/${slug}` : undefined;
}

export function getCaseStudies(data: PortfolioData): ProjectEntry[] {
	return Object.values(data.projects).filter(caseStudyPath);
}
