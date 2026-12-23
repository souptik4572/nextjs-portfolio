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
import { SECTION_KEYS } from "@/lib/data";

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

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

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

/** Every date in a period such as "July 2022 - Present", as sortable month numbers. */
function periodMonths(period: string): number[] {
	const dates = period.matchAll(
		/(?:\b([a-z]{3})[a-z]*\.?[\s-]+)?\b((?:19|20)\d{2})\b|\b(?:present|current|now|ongoing)\b/gi,
	);
	return Array.from(dates, ([, month = "", year]) =>
		year
			? Number(year) * 12 + Math.max(MONTHS.indexOf(month.toLowerCase()), 0)
			: Number.MAX_SAFE_INTEGER,
	);
}

/** Ongoing roles first, then by end date and start date. Unreadable periods go last. */
function byMostRecent([keyA, a]: [string, ExperienceEntry], [keyB, b]: [string, ExperienceEntry]) {
	const [startA = 0, endA = startA] = periodMonths(a.period);
	const [startB = 0, endB = startB] = periodMonths(b.period);
	return endB - endA || startB - startA || byKey(keyA, keyB);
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
			...personal,
			alternateRoles: roles.length > 0 ? roles : textList([personal.role]),
			heroMeta: Object.values(personal.heroMeta ?? {}).filter((cell) => cell?.value),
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
			entriesOf<ExperienceEntry>(raw.experience, {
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
					{ ...job, highlights: textList(job.highlights) },
				])
				.filter(([, job]) => job.role)
				.sort(byMostRecent),
		),
		projects: Object.fromEntries(
			entriesOf<ProjectEntry>(raw.projects, { title: "", description: "", tech: [] })
				.map(([key, project]): [string, ProjectEntry] => [
					key,
					{ ...project, tech: textList(project.tech) },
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
		impact: impact.length > 0 ? Object.fromEntries(impact) : undefined,
	};
}
