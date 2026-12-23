import { getVisibleSections, type PortfolioData } from "@/lib/data";
import { parsePeriod } from "@/lib/periods";

export interface CareerEvent {
	date: string;
	title: string;
	detail: string;
	ongoing: boolean;
}

/** Jobs, awards and degrees that carry a date, newest first. */
export function getCareerLog(data: PortfolioData): CareerEvent[] {
	const visible = getVisibleSections(data);
	const rows = [
		...(visible.includes("experience") ? Object.values(data.experience) : []).map((job) => ({
			period: job.period,
			title: `${job.role} at ${job.company}`,
			detail: job.story.summary || job.highlights[0] || "",
		})),
		...(visible.includes("achievements") ? Object.values(data.achievements) : []).map((item) => ({
			period: item.date,
			title: item.title,
			detail: item.description,
		})),
		...(visible.includes("education") ? Object.values(data.education) : []).map((entry) => ({
			period: entry.period,
			title: `Started ${entry.degree || "studying"}`,
			detail: entry.institution,
		})),
	];

	return rows
		.flatMap(({ period, title, detail }) => {
			const [start, end] = parsePeriod(period);
			// "Present" alone says nothing about when it began.
			if (!start || start.ongoing) return [];
			const event = { date: start.label, title, detail, ongoing: Boolean(end?.ongoing) };
			return [{ event, months: start.months }];
		})
		.sort((a, b) => b.months - a.months)
		.map(({ event }) => event);
}
