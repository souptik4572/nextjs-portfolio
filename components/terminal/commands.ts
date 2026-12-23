import { getCareerLog } from "@/lib/careerLog";
import { getVisibleSections, type PortfolioData, type SectionKey } from "@/lib/data";
import type { Comparison } from "@/types/portfolio";

export const COMMAND_GROUPS = ["Start here", "If you are hiring", "Everything else"] as const;

interface CommandInfo {
	group: (typeof COMMAND_GROUPS)[number];
	summary: string;
	/** Whether the site has anything for the command to show. Always, if not given. */
	isAvailable?: (data: PortfolioData) => boolean;
}

const shows = (section: SectionKey) => (data: PortfolioData) =>
	getVisibleSections(data).includes(section);
const hasProfiles = ({ personal }: PortfolioData) =>
	Object.keys(personal.coding_profiles).length > 0;

/** In the order they are listed. Each one needs an entry in output.tsx. */
const COMMANDS = {
	about: { group: "Start here", summary: "Me, in plain words" },
	experience: { group: "Start here", summary: "Work experience", isAvailable: shows("experience") },
	projects: { group: "Start here", summary: "Featured projects", isAvailable: shows("projects") },
	skills: { group: "Start here", summary: "Technical skills", isAvailable: shows("skills") },
	education: { group: "Start here", summary: "Degree and grade", isAvailable: shows("education") },
	achievements: {
		group: "Start here",
		summary: "Achievements & awards",
		isAvailable: shows("achievements"),
	},
	offers: {
		group: "Start here",
		summary: "Notable job offers",
		isAvailable: shows("notable_offers"),
	},
	match: {
		group: "If you are hiring",
		summary: "Check your job post",
		isAvailable: shows("skills"),
	},
	bench: {
		group: "If you are hiring",
		summary: "Before and after, drawn",
		isAvailable: (data) => getComparisons(data).length > 0,
	},
	log: {
		group: "If you are hiring",
		summary: "Career as a git log",
		isAvailable: (data) => getCareerLog(data).length > 0,
	},
	resume: {
		group: "If you are hiring",
		summary: "Open my résumé",
		isAvailable: ({ personal }) => personal.resume !== "",
	},
	contact: { group: "If you are hiring", summary: "How to reach me" },
	socials: {
		group: "If you are hiring",
		summary: "Coding profiles & links",
		isAvailable: (data) => hasProfiles(data) || data.personal.linkedin !== "",
	},
	coding: {
		group: "If you are hiring",
		summary: "Pick a coding profile",
		isAvailable: hasProfiles,
	},
	intro: { group: "Everything else", summary: "About me & contact links" },
	neofetch: { group: "Everything else", summary: "Summary card" },
	theme: { group: "Everything else", summary: "Toggle light / dark mode" },
	colors: { group: "Everything else", summary: "Recolour this terminal" },
	tour: { group: "Everything else", summary: "Let me show you around" },
	ls: { group: "Everything else", summary: "List available sections" },
	whoami: {
		group: "Everything else",
		summary: "Who are you?",
		isAvailable: ({ terminal }) => terminal.whoamiOutput !== "",
	},
	pwd: {
		group: "Everything else",
		summary: "Print working directory",
		isAvailable: ({ terminal }) => terminal.pwdPath !== "",
	},
	date: { group: "Everything else", summary: "Current date & time" },
	coffee: { group: "Everything else", summary: "Fuel the developer" },
	sudo: { group: "Everything else", summary: "Try running as root 😏" },
	help: { group: "Everything else", summary: "List every command" },
	clear: { group: "Everything else", summary: "Clear the terminal" },
} satisfies Record<string, CommandInfo>;

export type CommandName = keyof typeof COMMANDS;

export interface Command extends CommandInfo {
	name: CommandName;
}

const ALIASES = new Map<string, CommandName>([
	["?", "help"],
	["awards", "achievements"],
	["benchmark", "bench"],
	["brew", "coffee"],
	["cls", "clear"],
	["cv", "resume"],
	["email", "contact"],
	["git log", "log"],
	["impact", "bench"],
	["man", "help"],
	["stack", "skills"],
	["work", "experience"],
]);

export function getCommands(data: PortfolioData): Command[] {
	return (Object.entries(COMMANDS) as [CommandName, CommandInfo][])
		.filter(([, { isAvailable }]) => isAvailable?.(data) ?? true)
		.map(([name, info]) => ({ name, ...info }));
}

/** Before-and-after comparisons of the jobs shown on the site. */
export function getComparisons(data: PortfolioData): Comparison[] {
	if (!shows("experience")(data)) return [];
	return Object.values(data.experience).flatMap((job) => job.story.comparisons);
}

/** How many letters have to be added, dropped or replaced to turn one word into the other. */
function editDistance(a: string, b: string): number {
	let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
	for (let i = 1; i <= a.length; i++) {
		const row = [i];
		for (let j = 1; j <= b.length; j++) {
			const replaced = previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
			row.push(Math.min(previous[j] + 1, row[j - 1] + 1, replaced));
		}
		previous = row;
	}
	return previous[b.length];
}

/** The command a mistyped word was probably meant to be. */
function closestCommand(word: string, commands: Command[]): string {
	const ranked = commands
		.map(({ name }) => ({ name, distance: editDistance(word, name) }))
		.sort((a, b) => a.distance - b.distance);
	return ranked[0].distance <= Math.max(1, Math.floor(word.length / 3)) ? ranked[0].name : "";
}

/** Splits what was typed into a command and the rest. For unknown commands, `arg` is a suggestion. */
export function parseCommand(
	input: string,
	commands: Command[],
): { name: CommandName | "unknown"; arg: string } {
	const find = (name: string) => commands.find((command) => command.name === name)?.name;
	const line = input.trim().toLowerCase().replace(/\s+/g, " ");
	const [word] = line.split(" ");
	const arg = input.trim().slice(word.length).trim();

	// What `ls` lists can be opened like files: "cat experience", "cd projects/", "open resume.pdf".
	if (/^(?:cat|cd|open)$/.test(word) && arg) {
		const file = find(arg.toLowerCase().replace(/^[./~]+|\.\w+$|\/$/g, ""));
		return file ? { name: file, arg: "" } : { name: "unknown", arg: "" };
	}

	const name = find(ALIASES.get(line) ?? ALIASES.get(word) ?? word);
	return name ? { name, arg } : { name: "unknown", arg: closestCommand(word, commands) };
}
