import { getPageSections, isImpactEnabled, type PortfolioData, type SectionKey } from "@/lib/data";

export interface TourStop {
	/** What the guide points at, and where on it (fractions of its width and height). */
	target: string;
	at: { x: number; y: number };
	/** Puts the label above the pointer, for targets whose content sits below. */
	above?: boolean;
	text: string;
	/** A control the guide presses while it is there. */
	press?: string;
}

/** Time spent on each stop. */
export const STOP_MS = 4800;

const COUNT_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

/** The stops that exist with the current content, in the order they are on the page. */
export function getTourStops(data: PortfolioData): TourStop[] {
	const jobs = Object.values(data.experience);
	const comparison = jobs.flatMap((job) => job.story.comparisons)[0];
	const hasDetail = jobs.some(({ story }) => story.detail || story.outcomes.some((o) => o.detail));
	const questions = Object.values(data.projects)[0]?.showcase.demo ?? [];
	const results = isImpactEnabled(data.layout.section_order) ? data.impact.length : 0;

	const stops: Partial<Record<SectionKey, TourStop[]>> = {
		intro: results > 0
			? [
					{
						target: "[data-tour=results]",
						at: { x: 0.05, y: 0.96 },
						text: `Start here. ${COUNT_WORDS[results] ?? results} ${results === 1 ? "result" : "results"} from my work so far.`,
					},
				]
			: [],
		experience: [
			...(hasDetail
				? [
						{
							target: "[data-tour=detail]",
							at: { x: 0.5, y: 0.75 },
							text: "Technical? This switch adds the engineering detail.",
							press: "[data-tour=detail][data-on=false]",
						},
					]
				: []),
			...(comparison
				? [
						{
							target: "[data-tour=comparison]",
							at: { x: 0.62, y: 0.72 },
							text: `This is ${100 - comparison.percent}% less waiting, drawn to scale.`,
							press: "[data-tour=replay]",
						},
					]
				: []),
		],
		projects: questions.length > 0
			? [
					{
						target: "[data-tour=question]",
						at: { x: 0.5, y: 0.08 },
						above: true,
						text: "This project answers with sources. I will ask it something.",
						press: "[data-tour=question]",
					},
				]
			: [],
	};

	const sections = getPageSections(data);
	return [
		...sections.flatMap((section) => stops[section] ?? []),
		...(sections.includes("contact")
			? [
					{
						target: "[data-tour=contact]",
						at: { x: 0.9, y: 0.6 },
						text: "That is the short version. Write to me here.",
					},
				]
			: []),
	];
}

/** Rounded to five seconds, as promised on the button. */
export function getTourSeconds(stops: TourStop[]): number {
	return Math.max(5, Math.round(((stops.length - 1) * STOP_MS) / 5000) * 5);
}
