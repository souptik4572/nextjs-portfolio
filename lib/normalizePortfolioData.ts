import type {
	AchievementEntry,
	EducationEntry,
	ExperienceEntry,
	ImpactStat,
	OfferEntry,
	PortfolioData,
	ProjectEntry,
	SkillGroup,
} from "@/lib/data";
import { DEFAULT_IMPACT_STATS, SECTION_KEYS, buildDefaultHeroMeta } from "@/lib/data";
import { parsePeriod } from "@/lib/periods";
import { STARTER_PERSONAL, starterShowcase, starterStory } from "@/lib/starterContent";
import type { ExperienceStory, ProjectPreview, ProjectShowcase } from "@/types/portfolio";

type RawCollection<T> = Record<string, Partial<T> | null> | null;

/** The database response before gaps are filled: any level can be missing. */
export type RawPortfolioData = {
	layout?: Partial<PortfolioData["layout"]>;
	theme?: Partial<PortfolioData["theme"]>;
	meta?: Partial<PortfolioData["meta"]>;
	terminal?: Partial<PortfolioData["terminal"]>;
	personal?: Partial<PortfolioData["personal"]>;
	skills?: RawCollection<SkillGroup>;
	experience?: RawCollection<ExperienceEntry>;
	projects?: RawCollection<ProjectEntry>;
	achievements?: RawCollection<AchievementEntry>;
	notable_offers?: RawCollection<OfferEntry>;
	education?: RawCollection<EducationEntry>;
	impact?: RawCollection<ImpactStat>;
};

/** Most useful first; groups added later follow in stored order. Matches the admin editor. */
const SKILL_GROUP_ORDER = [
	"languages",
	"libraries_frameworks",
	"databases",
	"infrastructure",
	"others",
];

const PROJECT_PREVIEWS: readonly ProjectPreview[] = ["code", "voice", "video", "questions"];

const byKey = (a: string, b: string) => a.localeCompare(b, "en", { numeric: true });

function entriesOf<T extends object>(
	collection: RawCollection<T> | undefined,
	blank: T,
): [string, T][] {
	return Object.entries(collection ?? {})
		.filter((pair): pair is [string, Partial<T>] => typeof pair[1] === "object" && pair[1] !== null)
		.map(([key, entry]) => [key, { ...blank, ...entry }]);
}

/** Drops blank rows; also accepts the index-keyed object the database returns for lists with gaps. */
function textList(value: unknown): string[] {
	return Object.values(value ?? {}).filter(
		(item): item is string => typeof item === "string" && item.trim() !== "",
	);
}

/** Admin-defined `order` first, unordered entries last, then by key (proj-2 before proj-10). */
function byDisplayOrder<T extends { order?: number }>([keyA, a]: [string, T], [keyB, b]: [string, T]) {
	const orderA = a.order ?? Number.POSITIVE_INFINITY;
	const orderB = b.order ?? Number.POSITIVE_INFINITY;
	return orderA === orderB ? byKey(keyA, keyB) : orderA - orderB;
}

/** Rows of a stored list with their gaps filled, leaving out those without `required`. */
function rowsOf<T extends object>(value: unknown, blank: T, required: keyof T): T[] {
	return Object.values(value ?? {})
		.filter((row): row is Partial<T> => typeof row === "object" && row !== null)
		.map((row) => ({ ...blank, ...row }))
		.filter((row) => String(row[required]).trim() !== "");
}

/** Ongoing roles first, then by end date and start date. Unreadable periods go last. */
function byMostRecent([keyA, a]: [string, ExperienceEntry], [keyB, b]: [string, ExperienceEntry]) {
	const [startA = 0, endA = startA] = parsePeriod(a.period).map((date) => date.months);
	const [startB = 0, endB = startB] = parsePeriod(b.period).map((date) => date.months);
	return endB - endA || startB - startA || byKey(keyA, keyB);
}

/** A missing story was never written, so the starter text applies; a saved one is used as it is. */
export function normalizeStory(
	story: Partial<ExperienceStory> | null | undefined,
	company: string,
): ExperienceStory {
	const { summary = "", detail = "", comparisons, outcomes } = story ?? starterStory(company);
	return {
		summary,
		detail,
		comparisons: rowsOf(comparisons, { label: "", percent: 0, note: "" }, "label")
			.map((row) => ({ ...row, percent: Math.min(100, Number(row.percent) || 0) }))
			.filter((row) => row.percent > 0),
		outcomes: rowsOf(outcomes, { title: "", text: "", detail: "" }, "title"),
	};
}

/** Same rule as `normalizeStory`: starter text only while nothing has been saved. */
export function normalizeShowcase(
	showcase: Partial<ProjectShowcase> | null | undefined,
	github: string | undefined,
): ProjectShowcase {
	const saved = showcase ?? starterShowcase(github);
	const point = { title: "", text: "" };
	return {
		summary: saved.summary ?? "",
		preview: PROJECT_PREVIEWS.find((preview) => preview === saved.preview) ?? "code",
		demo: rowsOf(saved.demo, { question: "", answer: "", source: "" }, "question"),
		demoStages: textList(saved.demoStages),
		caseStudy: {
			lead: saved.caseStudy?.lead ?? "",
			stepsTitle: saved.caseStudy?.stepsTitle ?? "",
			steps: rowsOf(
				saved.caseStudy?.steps,
				{ name: "", title: "", plain: "", tech: "" },
				"name",
			),
			decisions: rowsOf(saved.caseStudy?.decisions, point, "title"),
			stack: rowsOf(saved.caseStudy?.stack, point, "title"),
		},
	};
}

function skillGroupRank(key: string): number {
	const index = SKILL_GROUP_ORDER.indexOf(key);
	return index === -1 ? SKILL_GROUP_ORDER.length : index;
}

/**
 * Turns the raw Realtime Database response into a complete `PortfolioData`.
 *
 * The database never stores empty lists or objects, so anything an admin clears,
 * or has only just added, comes back missing instead of empty. Filling the gaps
 * once here means components can trust the types. Entries without a title yet are
 * left out until they are ready to show, and every collection is returned in
 * display order.
 */
export function normalizePortfolioData(raw: RawPortfolioData): PortfolioData {
	const personal = {
		name: "",
		initials: "",
		domain: "",
		role: "",
		bio: "",
		contactBlurb: "",
		email: "",
		linkedin: "",
		location: "",
		resume: "",
		...raw.personal,
	};
	const roles = textList(personal.alternateRoles);
	const savedFacts = rowsOf(personal.heroMeta, { label: "", value: "", detail: "" }, "value");
	const heroMeta =
		savedFacts.length > 0
			? savedFacts
			: buildDefaultHeroMeta(personal.location).filter((cell) => cell.value);
	// Before it had a field of its own, availability was written beside the location.
	const besideLocation =
		personal.location && savedFacts.find((cell) => cell.value === personal.location)?.detail;
	const impact = entriesOf<ImpactStat>(raw.impact, { value: "", suffix: "", label: "" })
		// Hand-edited values can be stored as numbers.
		.map(([key, stat]): [string, ImpactStat] => [key, { ...stat, value: String(stat.value) }])
		.filter(([, stat]) => stat.value)
		.sort(byDisplayOrder);

	return {
		layout: { section_order: raw.layout?.section_order ?? [...SECTION_KEYS] },
		theme: { defaultMode: raw.theme?.defaultMode === "dark" ? "dark" : "light" },
		meta: {
			title: personal.name,
			description: personal.bio,
			ogTitle: personal.name,
			ogDescription: personal.bio,
			devTitle: `${personal.name} | Terminal`,
			devDescription: personal.bio,
			...raw.meta,
			keywords: textList(raw.meta?.keywords),
		},
		terminal: {
			welcomeMessage: "",
			pwdPath: "",
			whoamiOutput: "",
			windowTitle: "",
			prompt: "$ ",
			...raw.terminal,
		},
		personal: {
			...STARTER_PERSONAL,
			...(besideLocation && { availability: besideLocation }),
			...personal,
			alternateRoles: roles.length > 0 ? roles : textList([personal.role]),
			heroMeta,
			coding_profiles: Object.fromEntries(
				entriesOf(personal.coding_profiles, { title: "", url: "", image: "" }).filter(
					([, profile]) => profile.url,
				),
			),
		},
		skills: Object.fromEntries(
			entriesOf<SkillGroup>(raw.skills, { category: "", items: [] })
				.map(([key, group]): [string, SkillGroup] => [key, { ...group, items: textList(group.items) }])
				.filter(([, group]) => group.items.length > 0)
				.sort(([keyA], [keyB]) => skillGroupRank(keyA) - skillGroupRank(keyB) || byKey(keyA, keyB)),
		),
		experience: Object.fromEntries(
			entriesOf<Omit<ExperienceEntry, "story"> & { story?: ExperienceStory }>(raw.experience, {
				company: "",
				companyLogo: "",
				companyWebsite: "",
				role: "",
				period: "",
				location: "",
				highlights: [],
			})
				.map(([key, job]): [string, ExperienceEntry] => [
					key,
					{
						...job,
						highlights: textList(job.highlights),
						story: normalizeStory(job.story, job.company),
					},
				])
				.filter(([, job]) => job.role)
				.sort(byMostRecent),
		),
		projects: Object.fromEntries(
			entriesOf<Omit<ProjectEntry, "showcase"> & { showcase?: ProjectShowcase }>(raw.projects, {
				title: "",
				description: "",
				tech: [],
			})
				.map(([key, project]): [string, ProjectEntry] => [
					key,
					{
						...project,
						tech: textList(project.tech),
						showcase: normalizeShowcase(project.showcase, project.github),
					},
				])
				.filter(([, project]) => project.title)
				.sort(byDisplayOrder),
		),
		achievements: Object.fromEntries(
			entriesOf<AchievementEntry>(raw.achievements, { title: "", date: "", description: "" }).filter(
				([, achievement]) => achievement.title,
			),
		),
		notable_offers: Object.fromEntries(
			entriesOf<OfferEntry>(raw.notable_offers, {
				company: "",
				companyLogo: "",
				companyUrl: "",
				role: "",
				period: "",
			})
				.filter(([, offer]) => offer.company && offer.visible !== false)
				.sort(byDisplayOrder),
		),
		education: Object.fromEntries(
			entriesOf<EducationEntry>(raw.education, {
				institution: "",
				degree: "",
				period: "",
				gpa: "",
			}).filter(([, entry]) => entry.degree || entry.institution),
		),
		impact: impact.length > 0 ? impact.map(([, stat]) => stat) : DEFAULT_IMPACT_STATS,
	};
}
