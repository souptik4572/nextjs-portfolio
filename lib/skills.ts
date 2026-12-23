import { getVisibleSections, type PortfolioData } from "@/lib/data";
import { shortTitle } from "@/lib/projects";

/** Different names for one skill, as they look after `skillKey` has simplified them. */
const SYNONYMS: Record<string, string> = {
	amazonwebservices: "aws",
	dynamo: "dynamodb",
	elastic: "elasticsearch",
	golang: "go",
	js: "javascript",
	k8s: "kubernetes",
	mongo: "mongodb",
	postgres: "postgresql",
	restapis: "rest",
	spring: "springboot",
	ts: "typescript",
};

/** How a skill may be written, as regular-expression source. Others match by their own name. */
const SPELLINGS: Record<string, string> = {
	aws: "aws|amazon web services",
	dynamodb: "dynamo[\\s-]?db|dynamo",
	elasticsearch: "elastic[\\s-]?search|elastic",
	express: "express(?:[\\s.]?js)?",
	go: "go(?:lang)?",
	javascript: "javascript|js",
	kubernetes: "kubernetes|k8s",
	microservices: "micro[\\s-]?services?",
	mongodb: "mongo[\\s-]?db|mongo",
	next: "next[\\s.]?js",
	node: "node(?:[\\s.]?js)?",
	postgresql: "postgres(?:ql)?",
	react: "react(?:[\\s.]?js)?(?![\\s-]native)",
	rest: "rest(?:ful)?(?:[\\s-]apis?)?",
	springboot: "spring(?:[\\s-]?boot)?",
	typescript: "typescript|ts",
};

/**
 * Skills that are also everyday words. In sentences they only count when written the
 * way the technology is, so "go to market" or "how we react" don't match.
 */
const SPELLINGS_IN_PROSE: Record<string, string> = {
	express: "Express(?:\\.?js|JS)?|express\\.?js",
	gin: "Gin",
	go: "[Gg]olang|Go(?! (?:to|above|ahead|beyond|for|further|live|on|the|through)\\b)",
	node: "Node(?:\\.?js|JS)?|node\\.?js",
	rag: "RAG",
	react: "(?:React(?:\\.?js|JS)?|react\\.?js)(?! Native)",
	rest: "REST(?:ful)?(?: APIs?)?",
};

/** Usually named in descriptions rather than in skill lists. Used only if this site mentions them. */
const CONCEPTS = [
	"GraphQL",
	"REST APIs",
	"Microservices",
	"OpenAPI",
	"RBAC",
	"RAG",
	"SQL",
	"JUnit",
	"Jest",
	"Gin",
	"Web3.js",
	"WebSockets",
	"Kafka",
	"gRPC",
];

const VERSION = /\s+\d+(?:\.\d+)*$/;
/** Longer text is read as a job post, shorter text as a list of skills. */
const LIST_LENGTH = 90;
const FILLER = /^(?:and|or|with|the|apis?|etc)$/i;

/** The same for every spelling of a skill: "NodeJS" and "Node.js", "React 18" and "ReactJS". */
export function skillKey(label: string): string {
	const plain = label.replace(VERSION, "").toLowerCase().replace(/[^a-z0-9+#]/g, "");
	const key = plain.length > 4 ? plain.replace(/js$/, "") : plain;
	return SYNONYMS[key] ?? key;
}

/** Matches a label by its own name, or by either half of "OOP & Design Patterns". */
function ownSpelling(label: string): string {
	return label
		.replace(VERSION, "")
		.split(/\s*[&/]\s*/)
		.map((name) =>
			name
				.split(/[\s.-]+/)
				.map((word) => word.replace(/[^\w]/g, "\\$&"))
				.join("[\\s.-]?"),
		)
		.join("|");
}

function skillPattern(label: string, inProse: boolean): RegExp {
	const key = skillKey(label);
	const prose = inProse ? SPELLINGS_IN_PROSE[key] : undefined;
	return new RegExp(
		`(^|[^A-Za-z0-9.+#])(?:${prose ?? SPELLINGS[key] ?? ownSpelling(label)})(?![A-Za-z0-9+#])`,
		prose ? "g" : "gi",
	);
}

const mentions = (text: string, label: string) => skillPattern(label, true).test(text);

/** Jobs and projects a visitor can actually see, with what they say about how they were built. */
function visibleWork(data: PortfolioData) {
	const visible = getVisibleSections(data);
	return {
		jobs: visible.includes("experience") ? Object.values(data.experience) : [],
		projects: (visible.includes("projects") ? Object.values(data.projects) : []).map((project) => {
			const { steps, decisions, stack } = project.showcase.caseStudy;
			const caseStudy = [
				...steps.flatMap(({ plain, tech }) => [plain, tech]),
				...[...decisions, ...stack].map(({ text }) => text),
			].join("\n");
			return { ...project, caseStudy };
		}),
	};
}

/** Where a skill was used, in a sentence or two, if the experience or projects say so. */
export function describeSkillUse(data: PortfolioData, label: string): string | undefined {
	const { jobs, projects } = visibleWork(data);

	for (const { company, story, highlights } of jobs) {
		const told =
			story.outcomes.find((outcome) => mentions(Object.values(outcome).join("\n"), label))?.text ??
			(mentions(`${story.summary}\n${story.detail}`, label) ? story.summary : undefined) ??
			highlights.find((highlight) => mentions(highlight, label));
		if (told) return `Used at ${company}. ${told}`;
	}

	const key = skillKey(label);
	const names = projects
		.filter(
			({ tech, caseStudy }) =>
				tech.some((name) => skillKey(name) === key) || mentions(caseStudy, label),
		)
		.map(({ title }) => shortTitle(title));
	return names.length > 0
		? `Used in ${new Intl.ListFormat("en-GB").format(names)}.`
		: undefined;
}

/** Every skill named on the site, once each, however it is spelled. */
function getSiteSkills(data: PortfolioData): string[] {
	const { jobs, projects } = visibleWork(data);
	const text = [
		...jobs.flatMap(({ story, highlights }) => [
			...highlights,
			story.summary,
			story.detail,
			...story.outcomes.flatMap((outcome) => Object.values(outcome)),
		]),
		...projects.flatMap(({ description, caseStudy }) => [description, caseStudy]),
	].join("\n");
	const labels = [
		...Object.values(data.skills).flatMap((group) => group.items),
		...projects.flatMap((project) => project.tech),
		...CONCEPTS.filter((concept) => mentions(text, concept)),
	];
	const unique = new Map<string, string>();
	for (const label of labels) {
		const key = skillKey(label);
		if (!unique.has(key)) unique.set(key, label.replace(VERSION, ""));
	}
	return [...unique.values()];
}

export interface SkillMatch {
	found: string[];
	/** Skills asked for that the site doesn't mention. Only known when the text is a list. */
	missing: string[];
	isJobPost: boolean;
}

/** Compares a list of skills, or a whole job post, with what is on this site. */
export function matchSkills(data: PortfolioData, text: string): SkillMatch {
	const isJobPost = text.length > LIST_LENGTH;
	let rest = text;
	const found = getSiteSkills(data).filter((label) => {
		const pattern = skillPattern(label, isJobPost);
		if (text.search(pattern) === -1) return false;
		rest = rest.replace(pattern, "$1,");
		return true;
	});
	const missing = rest
		.split(/[,;/|\n]+|\s+and\s+/i)
		.map((part) => part.trim())
		.filter((part) => part && !FILLER.test(part));
	return { found, missing: isJobPost ? [] : missing, isJobPost };
}

/** A search to try, made of skills that are listed: "java, spring boot, mysql". */
export function exampleSkills(data: PortfolioData): string {
	return Object.values(data.skills)
		.slice(0, 3)
		.map((group) => group.items[0].toLowerCase())
		.join(", ");
}
