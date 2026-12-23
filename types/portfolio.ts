/**
 * Full typed data model for the portfolio, matching Firebase Realtime Database structure.
 * Admin editors derive all their types from here.
 */

export interface SectionOrder {
  enabled: boolean;
  order: number;
}

export interface LayoutConfig {
  section_order: Record<string, SectionOrder>;
}

export interface ThemeConfig {
  defaultMode: "light" | "dark";
}

export interface MetaConfig {
  title: string;
  description: string;
  keywords: string[];
  ogTitle: string;
  ogDescription: string;
  devTitle: string;
  devDescription: string;
}

export interface TerminalConfig {
  welcomeMessage: string;
  pwdPath: string;
  whoamiOutput: string;
  windowTitle: string;
  prompt: string;
}

export interface CodingProfile {
  title: string;
  url: string;
  image: string;
}

/** One key fact (e.g. Role / Experience / Based in / Stack). */
export interface HeroMetaCell {
  /** Short label (e.g. "Role"). */
  label: string;
  /** Headline value (e.g. "SDE-2"). */
  value: string;
  /** Secondary detail line under the value (e.g. "Seamless Distribution Systems"). */
  detail: string;
}

export interface PersonalConfig {
  name: string;
  initials: string;
  domain: string;
  role: string;
  alternateRoles: string[];
  bio: string;
  contactBlurb: string;
  email: string;
  linkedin: string;
  location: string;
  resume: string;
  coding_profiles: Record<string, CodingProfile>;
  /** Key facts listed by the terminal. Optional — absent on portfolios created before this feature. */
  heroMeta?: HeroMetaCell[];
  /** Opening line of the hero; also on the link preview image. */
  tagline?: string;
  /** Follows the location in the hero, e.g. "Open to remote and hybrid roles". */
  availability?: string;
  /** The hero terminal's answer to `about`. One paragraph per line. */
  about?: string;
  /** Heading of the contact section. */
  contactHeading?: string;
}

export interface SkillCategory {
  category: string;
  items: string[];
}

export interface SkillsConfig {
  languages: SkillCategory;
  libraries_frameworks: SkillCategory;
  databases: SkillCategory;
  infrastructure: SkillCategory;
  others: SkillCategory;
}

/** Something a job achieved, told in plain language. */
export interface Outcome {
  title: string;
  text: string;
  /** Technical line, shown when a visitor asks for the engineering detail. */
  detail: string;
}

/** Draws a pair of before/after bars. */
export interface Comparison {
  label: string;
  /** How long it takes now, as a percentage of how long it used to take (1–100). */
  percent: number;
  note: string;
}

/**
 * Plain-language version of a job for the home page.
 *
 * `summary` is always saved, even when empty. Realtime Database drops empty lists,
 * so that is what tells a story that was cleared from one that was never written.
 */
export interface ExperienceStory {
  summary: string;
  /** Technical line for the whole job; outcomes carry their own. */
  detail: string;
  comparisons: Comparison[];
  outcomes: Outcome[];
}

export interface ExperienceEntry {
  company: string;
  companyLogo: string;
  companyWebsite: string;
  role: string;
  period: string;
  location: string;
  highlights: string[];
  /** Optional — absent on jobs saved before this feature. */
  story?: ExperienceStory;
}

/** Illustration at the top of a project card. */
export type ProjectPreview = "code" | "voice" | "video" | "questions";

export interface DemoQuestion {
  question: string;
  answer: string;
  /** Key of the section the answer comes from; empty when there is no source. */
  source: string;
}

export interface CaseStudyStep {
  /** Button label, one or two words. */
  name: string;
  title: string;
  plain: string;
  /** Technical line under the plain explanation. */
  tech: string;
}

export interface CaseStudyPoint {
  title: string;
  text: string;
}

/** Content of a project's own page, /projects/<name>. */
export interface CaseStudy {
  lead: string;
  /** Heading above the steps, e.g. "What happens when you ask". */
  stepsTitle: string;
  steps: CaseStudyStep[];
  decisions: CaseStudyPoint[];
  /** What it is built with: area → tools. */
  stack: CaseStudyPoint[];
}

/**
 * How a project is presented on the home page and on its case study page.
 * `summary` is always saved, for the same reason as in `ExperienceStory`.
 */
export interface ProjectShowcase {
  /** Short plain-language description; the full `description` stays on /projects. */
  summary: string;
  preview: ProjectPreview;
  /** Questions a visitor can ask; the leading project shows them as a live demo. */
  demo: DemoQuestion[];
  /** Stages the demo lights up on its way to an answer. */
  demoStages: string[];
  caseStudy: CaseStudy;
}

export interface ProjectEntry {
  title: string;
  tech: string[];
  description: string;
  github: string;
  live: string;
  /** 1-based display order. Optional for backwards compatibility. */
  order?: number;
  /** Optional — absent on projects saved before this feature. */
  showcase?: ProjectShowcase;
}

export interface AchievementEntry {
  title: string;
  date: string;
  description: string;
}

export interface NotableOffer {
  company: string;
  companyLogo: string;
  role: string;
  period: string;
  companyUrl: string;
  visible: boolean;
  /** 1-based display order. Optional for backwards compatibility with entries written before ordering existed. */
  order?: number;
}

export interface EducationEntry {
  institution: string;
  degree: string;
  period: string;
  gpa: string;
}

export interface ImpactStat {
  /** Headline metric — the numeric part is animated as a count-up (e.g. "1000", "70", "10K"). */
  value: string;
  /** Small accent text rendered after the number (e.g. "ms+", "%", "+"). */
  suffix: string;
  /** Short description below the number. */
  label: string;
  /** 1-based display order. Optional for backwards compatibility. */
  order?: number;
}

export interface PortfolioData {
  layout: LayoutConfig;
  theme: ThemeConfig;
  meta: MetaConfig;
  terminal: TerminalConfig;
  personal: PersonalConfig;
  skills: SkillsConfig;
  experience: Record<string, ExperienceEntry>;
  projects: Record<string, ProjectEntry>;
  achievements: Record<string, AchievementEntry>;
  notable_offers: Record<string, NotableOffer>;
  education: Record<string, EducationEntry>;
  /** Selected-impact counters shown under the hero. Optional — absent on portfolios created before this feature. */
  impact?: Record<string, ImpactStat>;
}
