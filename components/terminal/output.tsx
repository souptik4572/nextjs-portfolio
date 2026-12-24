"use client";
import { createContext, Fragment, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { getCareerLog } from "@/lib/careerLog";
import { caseStudyPath, FEATURED_COUNT, shortTitle } from "@/lib/projects";
import { exampleSkills, matchSkills } from "@/lib/skills";
import { COMMAND_GROUPS, getCommands, getComparisons, type CommandName } from "./commands";

export const COLOR_SCHEMES = ["classic", "green", "amber"] as const;

/** Types a command into the terminal and runs it, so output can link to other commands. */
export const RunCommand = createContext<(command: string) => void>(() => {});

function CommandLink({ command, children }: { command: string; children?: React.ReactNode }) {
  const run = useContext(RunCommand);
  return (
    <button type="button" className="cli-link" onClick={() => run(command)}>
      {children ?? command}
    </button>
  );
}

function ExternalLink({ href, children }: { href: string; children?: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children ?? href.replace(/^https?:\/\/(?:www\.)?|\/$/g, "")}
    </a>
  );
}

function EmailLink() {
  const { email } = usePortfolioData().personal;
  return <a href={`mailto:${email}`}>{email}</a>;
}

/** Label and value pairs. Rows without a value are left out. */
function Table({
  rows,
  narrow = false,
}: {
  rows: [label: React.ReactNode, value: React.ReactNode][];
  /** Short labels keep their column on phones, where others move above their value. */
  narrow?: boolean;
}) {
  const style = narrow
    ? { "--key-width": "10ch", "--key-width-narrow": "10ch minmax(0, 1fr)" }
    : undefined;
  return (
    <dl className="cli-table" style={style as React.CSSProperties}>
      {rows
        .filter(([, value]) => value)
        .map(([label, value], i) => (
          <div key={i}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
    </dl>
  );
}

function Title({ children, note }: { children: React.ReactNode; note?: React.ReactNode }) {
  return (
    <p className="cli-ok font-bold [&:not(:first-child)]:mt-3.5">
      {children} {note && <span className="font-normal text-muted">{note}</span>}
    </p>
  );
}

function About() {
  const { about, bio } = usePortfolioData().personal;
  return (about || bio)
    .split(/\n+/)
    .filter((paragraph) => paragraph.trim())
    .map((paragraph) => <p key={paragraph}>{paragraph}</p>);
}

/** Drawn letters for the initials; other initials are set in large type instead. */
const LETTER_ART: Record<string, string[]> = {
  S: ["███████╗", "██╔════╝", "███████╗", "╚════██║", "███████║", "╚══════╝"],
  "/": ["    ██╗", "   ██╔╝", "  ██╔╝ ", " ██╔╝  ", "██╔╝   ", "╚═╝    "],
};

function Neofetch() {
  const { name, initials, heroMeta } = usePortfolioData().personal;
  const mark = `${initials}/`;
  const letters = Array.from(mark, (letter) => LETTER_ART[letter]);
  return (
    <div className="flex flex-wrap items-center gap-x-[30px] gap-y-3.5 py-1.5">
      {letters.every(Boolean) ? (
        <pre aria-hidden className="font-mono text-[13px] leading-[1.08] text-accent">
          {letters[0].map((_, row) => letters.map((letter) => letter[row]).join("")).join("\n")}
        </pre>
      ) : (
        <p aria-hidden className="text-6xl font-bold leading-none text-accent">
          {mark}
        </p>
      )}
      <div className="flex-[1_1_300px]">
        <Table
          narrow
          rows={[
            ["Name", name],
            ...heroMeta.map(({ label, value, detail }): [string, React.ReactNode] => [
              label,
              <Fragment key={label}>
                {value} {detail && <span className="text-muted">{detail}</span>}
              </Fragment>,
            ]),
          ]}
        />
      </div>
    </div>
  );
}

function Intro() {
  const { personal } = usePortfolioData();
  const github = personal.coding_profiles.github?.url;
  return (
    <>
      <Title>{[personal.name, personal.role].filter(Boolean).join(", ")}</Title>
      <p>{personal.bio}</p>
      <Table
        rows={[
          ["Email", personal.email && <EmailLink />],
          ["GitHub", github && <ExternalLink href={github} />],
          ["LinkedIn", personal.linkedin && <ExternalLink href={personal.linkedin} />],
          ["Location", personal.location],
        ]}
      />
    </>
  );
}

function Experience() {
  return Object.values(usePortfolioData().experience).map((job) => (
    <div key={`${job.company} ${job.period}`} className="[&:not(:first-child)]:mt-3.5">
      <p className="cli-ok font-bold">
        {job.role} <span className="cli-key">@ {job.company}</span>
      </p>
      <p className="text-muted">{[job.period, job.location].filter(Boolean).join(", ")}</p>
      <ul className="cli-bullets">
        {(job.highlights.length > 0
          ? job.highlights
          : job.story.outcomes.map(({ text }) => text)
        ).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  ));
}

function Projects() {
  const projects = Object.values(usePortfolioData().projects);
  return (
    <>
      {projects.slice(0, FEATURED_COUNT).map((project) => {
        const caseStudy = caseStudyPath(project);
        return (
          <div key={project.title} className="[&:not(:first-child)]:mt-3">
            <p className="cli-ok font-bold">{shortTitle(project.title)}</p>
            <p className="cli-warn">{project.tech.join(", ")}</p>
            <p>{project.description}</p>
            <p className="flex flex-wrap gap-x-4">
              {caseStudy && <Link href={caseStudy}>Case study</Link>}
              {project.github && <ExternalLink href={project.github}>GitHub</ExternalLink>}
              {project.live && <ExternalLink href={project.live}>Live demo</ExternalLink>}
            </p>
          </div>
        );
      })}
      {projects.length > FEATURED_COUNT && (
        <p className="mt-3">
          <Link href="/projects">All {projects.length} projects</Link>
        </p>
      )}
    </>
  );
}

function Skills() {
  const data = usePortfolioData();
  return (
    <>
      <Table
        rows={Object.values(data.skills).map(({ category, items }) => [category, items.join(", ")])}
      />
      <p className="text-muted">
        Hiring? Try <CommandLink command={`match ${exampleSkills(data)}`} />
      </p>
    </>
  );
}

function Education() {
  return Object.values(usePortfolioData().education).map((entry) => (
    <Fragment key={`${entry.degree} ${entry.period}`}>
      <Title note={entry.period && `(${entry.period})`}>{entry.degree}</Title>
      <p>{[entry.institution, entry.gpa].filter(Boolean).join(". ")}</p>
    </Fragment>
  ));
}

function Achievements() {
  return Object.values(usePortfolioData().achievements).map(({ title, date, description }) => (
    <Fragment key={title}>
      <Title note={date && `(${date})`}>{title}</Title>
      <p>{description}</p>
    </Fragment>
  ));
}

function Offers() {
  return (
    <>
      <Title>Notable Offers Received:</Title>
      <Table
        rows={Object.values(usePortfolioData().notable_offers).map((offer) => [
          offer.companyUrl ? (
            <ExternalLink href={offer.companyUrl}>{offer.company}</ExternalLink>
          ) : (
            offer.company
          ),
          <Fragment key={offer.company}>
            {offer.role} <span className="text-muted">{offer.period}</span>
          </Fragment>,
        ])}
      />
    </>
  );
}

function Match({ arg }: { arg: string }) {
  const data = usePortfolioData();
  if (!arg) {
    return (
      <>
        <p>Check a role against my skills. List them, or paste a whole job description.</p>
        <p>
          <CommandLink command={`match ${exampleSkills(data)}`} />
        </p>
      </>
    );
  }

  const { found, missing, isJobPost } = matchSkills(data, arg);
  const count = found.length;
  return (
    <>
      {count > 0 && (
        <>
          <p className="cli-ok font-bold">
            {isJobPost
              ? `${count} of my skills ${count === 1 ? "appears" : "appear"} in that description`
              : `${count} of ${count + missing.length} ${count === 1 ? "is" : "are"} on this site`}
          </p>
          <ul className="mb-1.5 flex flex-wrap gap-1.5">
            {found.map((skill) => (
              <li key={skill} className="cli-tag">
                {skill}
              </li>
            ))}
          </ul>
        </>
      )}
      {count === 0 && missing.length === 0 && (
        <p>Nothing in there matches the skills on this site.</p>
      )}
      {missing.length > 0 && (
        <p>
          <span className="cli-warn">Not listed here:</span> {missing.join(", ")}.{" "}
          <a href={`mailto:${data.personal.email}`}>Ask me about it</a>
        </p>
      )}
    </>
  );
}

function Bench() {
  const comparisons = getComparisons(usePortfolioData());
  return (
    <>
      <p className="text-muted">Time taken, before and after. Shorter is better.</p>
      <div
        role="img"
        aria-label={comparisons
          .map(({ label, percent }) => `${label}: ${percent}% of the time it used to take.`)
          .join(" ")}
        className="cli-bench"
      >
        {comparisons.map(({ label, percent }) => (
          <Fragment key={label}>
            <span>{label.toLowerCase()}</span>
            <i />
            <b>100</b>
            <span className="text-muted">now</span>
            <i
              className="cli-bench-now"
              // Grows at the same speed as the bar above, so it finishes sooner.
              style={{ width: `${percent}%`, animationDuration: `${percent * 0.018}s` }}
            />
            <b className="cli-ok">{percent}</b>
          </Fragment>
        ))}
      </div>
      {comparisons.map(({ note }) => note && <p key={note}>{note}</p>)}
    </>
  );
}

function Log() {
  const events = getCareerLog(usePortfolioData());
  return (
    <ol className="cli-graph">
      {events.map(({ date, title, detail, ongoing }, i) => (
        <li key={`${date} ${title}`}>
          <b className="cli-warn">{date}</b>{" "}
          {i === 0 && <span className="cli-ok">{ongoing ? "(HEAD, now)" : "(HEAD)"} </span>}
          {title}
          <span className="line-clamp-2 text-muted">
            {i === events.length - 1 ? "initial commit" : detail}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Resume() {
  return (
    <p>
      Opening résumé in a new tab…{" "}
      <ExternalLink href={usePortfolioData().personal.resume}>(or click here)</ExternalLink>
    </p>
  );
}

function Contact() {
  const { contactBlurb, email } = usePortfolioData().personal;
  return (
    <>
      {contactBlurb && <p>{contactBlurb}</p>}
      {email && (
        <p>
          <EmailLink />
        </p>
      )}
    </>
  );
}

function Socials() {
  const { coding_profiles, linkedin } = usePortfolioData().personal;
  return (
    <Table
      rows={[...Object.values(coding_profiles), { title: "LinkedIn", url: linkedin }].map(
        ({ title, url }) => [title, url && <ExternalLink key={url} href={url} />],
      )}
    />
  );
}

/** A list to walk with the arrow keys. Enter opens the profile, Escape goes back to the prompt. */
function Coding() {
  const profiles = Object.values(usePortfolioData().personal.coding_profiles);
  const list = useRef<HTMLUListElement>(null);
  const [note, setNote] = useState("[↑/↓] Navigate   [Enter] Open   [Esc] Cancel");

  useEffect(() => {
    list.current?.querySelector("a")?.focus({ preventScroll: true });
  }, []);

  function leave(message: string) {
    setNote(message);
    list.current?.closest(".cli")?.querySelector("input")?.focus({ preventScroll: true });
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") {
      event.stopPropagation();
      leave("Cancelled.");
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const links = Array.from(list.current?.querySelectorAll("a") ?? []);
    const step = event.key === "ArrowDown" ? 1 : -1;
    const next = links.indexOf(document.activeElement as HTMLAnchorElement) + step;
    links[(next + links.length) % links.length].focus({ preventScroll: true });
  }

  return (
    <>
      <Title>Coding Profiles, select one:</Title>
      <ul ref={list} onKeyDown={onKeyDown} className="my-1">
        {profiles.map(({ title, url }) => (
          <li key={url}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="cli-choice"
              onClick={() => leave(`Opened ${title} in a new tab.`)}
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
      <p role="status" className="whitespace-pre-wrap text-muted">
        {note}
      </p>
    </>
  );
}

function Help() {
  const commands = getCommands(usePortfolioData());
  return (
    <>
      <Title>Available Commands:</Title>
      {COMMAND_GROUPS.map((group) => (
        <div key={group}>
          <p className="mt-2.5 text-muted">{group}</p>
          <Table
            rows={commands
              .filter((command) => command.group === group)
              .map(({ name, summary }) => [<CommandLink key={name} command={name} />, summary])}
          />
        </div>
      ))}
    </>
  );
}

function Files() {
  const listed: CommandName[] = [
    "about",
    "experience",
    "skills",
    "projects",
    "offers",
    "education",
    "achievements",
    "socials",
    "resume",
  ];
  const available = getCommands(usePortfolioData()).map(({ name }) => name);
  return (
    <p className="flex flex-wrap gap-x-[22px] gap-y-1">
      {listed
        .filter((name) => available.includes(name))
        .map((name) => (
          <CommandLink key={name} command={name}>
            {name === "resume" ? "resume.pdf" : name}
          </CommandLink>
        ))}
    </p>
  );
}

function Sudo({ arg }: { arg: string }) {
  const { email } = usePortfolioData().personal;
  if (/^hire\b/i.test(arg)) {
    return (
      <>
        <Title>Permission granted.</Title>
        <p>
          The only command that works as root.{" "}
          <a href={`mailto:${email}?subject=${encodeURIComponent(`sudo ${arg}`)}`}>Write to me</a>{" "}
          and I will take it from there.
        </p>
      </>
    );
  }
  return (
    <>
      <p className="cli-bad font-bold">
        Permission denied: <span className="cli-warn">sudo {arg || "..."}</span>
      </p>
      <p>
        Nice try! This incident <em>will</em> be reported. You do not have root privileges.
      </p>
    </>
  );
}

function Coffee() {
  return (
    <>
      <pre aria-hidden className="cli-warn mb-2 font-mono text-[13px] leading-[1.3]">
        <span className="steam">{"  ( (\n   ) )\n"}</span>
        {" ........\n |      |]\n \\      /\n  `----`"}
      </pre>
      <p>
        I run on <span className="cli-ok font-bold">Java</span> (and sometimes{" "}
        <span className="cli-key font-bold">TypeScript</span> and{" "}
        <span className="cli-warn font-bold">Python</span>).
      </p>
    </>
  );
}

function Colors({ arg }: { arg: string }) {
  return (
    <>
      <p>{arg ? `Colours set to ${arg}.` : "Pick a colour scheme:"}</p>
      <p className="flex flex-wrap gap-x-[22px] gap-y-1">
        {COLOR_SCHEMES.map((scheme) => (
          <CommandLink key={scheme} command={`colors ${scheme}`} />
        ))}
      </p>
    </>
  );
}

function Unknown({ arg }: { arg: string }) {
  return (
    <>
      <p>
        <span className="cli-bad">Command not found.</span> Type <CommandLink command="help" /> for a
        list of valid commands.
      </p>
      {arg && (
        <p>
          Did you mean <CommandLink command={arg} />?
        </p>
      )}
    </>
  );
}

function Whoami() {
  return <p className="cli-ok">{usePortfolioData().terminal.whoamiOutput}</p>;
}

function Pwd() {
  return <p>{usePortfolioData().terminal.pwdPath}</p>;
}

/** What each command prints. `arg` is what followed it, or what running it returned. */
export const OUTPUT: Record<
  Exclude<CommandName, "clear"> | "unknown",
  (props: { arg: string }) => React.ReactNode
> = {
  about: About,
  experience: Experience,
  projects: Projects,
  skills: Skills,
  education: Education,
  achievements: Achievements,
  offers: Offers,
  match: Match,
  bench: Bench,
  log: Log,
  resume: Resume,
  contact: Contact,
  socials: Socials,
  coding: Coding,
  intro: Intro,
  neofetch: Neofetch,
  theme: ({ arg }) => (
    <Title>
      Theme toggled to <span className="cli-warn">{arg}</span> mode!
    </Title>
  ),
  colors: Colors,
  tour: ({ arg }) =>
    arg ? (
      <p>{arg}</p>
    ) : (
      <p>
        The tour runs on the home page. <Link href="/">Take me there</Link>
      </p>
    ),
  ls: Files,
  whoami: Whoami,
  pwd: Pwd,
  date: ({ arg }) => <p className="cli-key">{arg}</p>,
  coffee: Coffee,
  sudo: Sudo,
  help: Help,
  unknown: Unknown,
};
