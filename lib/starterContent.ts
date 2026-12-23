import type { ExperienceStory, ProjectShowcase } from "@/types/portfolio";

/**
 * Wording that came with the redesign, for the fields it introduced. It is used only
 * until the matching field is saved from the admin portal, whose forms start from the
 * same text; anything saved there wins, including text that was cleared on purpose.
 */
export const STARTER_PERSONAL = {
	tagline: "I make slow systems fast.",
	availability: "Open to remote and hybrid roles",
	about: [
		"I work on the software you never see: the part that answers when an app asks for something.",
		"Right now that is a mobile recharge platform used by 400K+ shops, handling about 1,200 transactions a second at its busiest.",
	].join("\n"),
	contactHeading: "Hiring a senior engineer?",
};

export const EMPTY_STORY: ExperienceStory = {
	summary: "",
	detail: "",
	comparisons: [],
	outcomes: [],
};

export const EMPTY_SHOWCASE: ProjectShowcase = {
	summary: "",
	preview: "code",
	demo: [],
	demoStages: [],
	caseStudy: { lead: "", stepsTitle: "", steps: [], decisions: [], stack: [] },
};

/** Keyed by company name, in lower case. */
const STORIES: Record<string, ExperienceStory> = {
	"seamless distribution systems": {
		summary:
			"I own services in the Electronic Recharge System, the platform shops use to sell mobile top-ups.",
		detail: "",
		comparisons: [
			{
				label: "Access approval",
				percent: 30,
				note: "An approval now needs 30% of the time it used to.",
			},
			{
				label: "API response",
				percent: 60,
				note: "The slowest APIs now answer in as little as 60% of the time.",
			},
		],
		outcomes: [
			{
				title: "Approvals stopped waiting in line",
				text: "I rebuilt the access system so approvals run on their own and each person sees only what their role allows.",
				detail: "Access Management Service, decoupled approvals, RBAC",
			},
			{
				title: "Reports stopped repeating themselves",
				text: "Each report went back to the database once per record. I made it fetch them together and tuned the searches left over.",
				detail: "N+1 queries removed, Elasticsearch and SQL optimised",
			},
			{
				title: "One place to look when things break",
				text: "I built the service that gathers logs from 10+ systems and makes them searchable together.",
				detail: "Log ingestion in Go with Gin, feeding Elasticsearch",
			},
			{
				title: "Teams agreed before they built",
				text: "I worked with product, design and backend teams on written agreements for how systems talk, then tested against them.",
				detail: "OpenAPI contracts, Jest and JUnit tests",
			},
		],
	},
	solulab: {
		summary:
			"I built two backend services for an NFT marketplace with 10K+ active users. Average responses came in under 50 ms, and I delivered 20+ new endpoints with the front-end and product teams.",
		detail:
			"REST and GraphQL, Web3.js and Ethers.js for minting, bulk uploads and token analytics",
		comparisons: [],
		outcomes: [],
	},
};

/** Keyed by GitHub repository, in lower case. */
const SHOWCASES: Record<string, ProjectShowcase> = {
	"souptik4572/ragfier": {
		summary:
			"Upload documents, ask a question, and get an answer that points to its source. If the documents do not hold the answer, it says so.",
		preview: "code",
		demo: [
			{
				question: "What does he do at Seamless?",
				answer:
					"He owns services in a mobile recharge platform. He rebuilt access approvals, sped up reports and made logs searchable.",
				source: "experience",
			},
			{
				question: "Has he worked with video?",
				answer:
					"Yes. His video streaming project converts uploads on the server and plays them in the browser.",
				source: "projects",
			},
			{
				question: "Can he cook?",
				answer: "There is not enough information here to answer that.",
				source: "",
			},
		],
		demoStages: ["You ask", "Search twice", "Merge", "Answer"],
		caseStudy: {
			lead: "Give any app the ability to answer questions from your own documents, and show where each answer came from.",
			stepsTitle: "What happens when you ask",
			steps: [
				{
					name: "Question",
					title: "Turn the question into numbers",
					plain:
						"The question is converted into a form that lets the system compare meanings, not only spelling.",
					tech: "OpenAI text-embedding-3-small, 1536 dimensions",
				},
				{
					name: "Two searches",
					title: "Look in two ways at once",
					plain:
						"One search finds passages that mean something similar. The other finds passages that use the same words.",
					tech: "pgvector cosine similarity with HNSW, plus Postgres full-text search",
				},
				{
					name: "Merge",
					title: "Combine both lists",
					plain: "A passage that ranks well in both searches rises to the top.",
					tech: "Weighted Reciprocal Rank Fusion inside one SQL function",
				},
				{
					name: "Re-check",
					title: "Read the best ones again",
					plain:
						"A second model reads the top passages next to the question and reorders them more carefully.",
					tech: "Cohere rerank-english-v3.0, with a local cross-encoder as fallback",
				},
				{
					name: "Guard",
					title: "Stop if the evidence is weak",
					plain:
						"When nothing is relevant enough, the user is told there is not enough information.",
					tech: "Relevance threshold on the top rerank score",
				},
				{
					name: "Answer",
					title: "Write it, with sources",
					plain:
						"The answer appears as it is written, and each source names the document, section and page.",
					tech: "GPT-4o streamed over SSE, citations resolved from source tags",
				},
			],
			decisions: [
				{
					title: "Search two ways",
					text: "Searching by meaning misses product codes and names. Searching by words misses paraphrases. RAGfier runs both and weights meaning at 0.7 and words at 0.3.",
				},
				{
					title: "Refuse to guess",
					text: "If the best match scores below a set threshold, it says there is not enough information instead of writing something plausible.",
				},
				{
					title: "Test the answers",
					text: "A saved set of questions is scored by an automated check, so a code change that makes answers worse can be stopped before release.",
				},
			],
			stack: [
				{ title: "Answering", text: "Python, FastAPI, GPT-4o, Claude Haiku" },
				{ title: "Search and storage", text: "PostgreSQL with pgvector, Supabase, Redis" },
				{ title: "Dashboard", text: "Next.js, Tailwind CSS, Zustand" },
				{ title: "Running and testing", text: "Docker, Kubernetes, GitHub Actions, Ragas" },
			],
		},
	},
	"souptik4572/chatterai": {
		...EMPTY_SHOWCASE,
		summary:
			"Talk to AI on your phone by typing, speaking or sending a photo. It makes pictures too, and chats stay on your device.",
		preview: "voice",
	},
	"souptik4572/video-streaming-poc": {
		...EMPTY_SHOWCASE,
		summary:
			"Upload a video. The server converts it for smooth streaming, then it plays in the browser.",
		preview: "video",
	},
	"souptik4572/contextual_chatbot": {
		...EMPTY_SHOWCASE,
		summary:
			"A website helper that shows questions to fit the context. It holds 100+, and admins can change them live.",
		preview: "questions",
	},
};

export function starterStory(company: string): ExperienceStory {
	return STORIES[company.trim().toLowerCase()] ?? EMPTY_STORY;
}

export function starterShowcase(github = ""): ProjectShowcase {
	const [, repository = ""] = github.toLowerCase().match(/github\.com\/([^/]+\/[^/?#]+)/) ?? [];
	return SHOWCASES[repository.replace(/\.git$/, "")] ?? EMPTY_SHOWCASE;
}
