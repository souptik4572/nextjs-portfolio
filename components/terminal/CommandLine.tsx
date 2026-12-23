"use client";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Maximize2, Minimize2 } from "lucide-react";
import WindowBar from "@/components/WindowBar";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useThemeSwitch } from "@/hooks/useThemeSwitch";
import { pulse } from "@/lib/siteMotion";
import { exampleSkills } from "@/lib/skills";
import { startTour } from "@/store/tourStore";
import { COMMAND_GROUPS, getCommands, parseCommand, type CommandName } from "./commands";
import { COLOR_SCHEMES, OUTPUT, RunCommand } from "./output";

interface Entry {
  id: number;
  input: string;
  command: keyof typeof OUTPUT;
  arg: string;
}

const KEY_MS = 26;
const MAX_ENTRIES = 30;
const MAX_HISTORY = 40;
/** A pasted job post is cut to this length in the log. */
const MAX_ECHO = 90;

const QUICK_COMPACT: CommandName[] = ["about", "experience", "projects", "match", "help"];
const QUICK: CommandName[] = [
  "help",
  "about",
  "experience",
  "projects",
  "skills",
  "match",
  "bench",
  "log",
  "contact",
  "resume",
];

/**
 * The site as a command line: small in the hero, full size on /dev. It only offers
 * commands that have something to show with the current content.
 */
export default function CommandLine({ compact = false }: { compact?: boolean }) {
  const data = usePortfolioData();
  const { personal, terminal } = data;
  const { otherTheme, switchTheme } = useThemeSwitch();
  const reduceMotion = usePrefersReducedMotion();
  const commands = useMemo(() => getCommands(data), [data]);

  const [greeting, setGreeting] = useState(!compact);
  const [entries, setEntries] = useState<Entry[]>(() =>
    (compact ? (["about"] as const) : (["whoami", "neofetch"] as const))
      .filter((name) => commands.some((command) => command.name === name))
      .map((name, id) => ({ id, input: name, command: name, arg: "" })),
  );
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  /** Position in the history while going through it; -1 for the line being typed. */
  const [recalled, setRecalled] = useState(-1);
  const [scheme, setScheme] = useState<(typeof COLOR_SCHEMES)[number]>("classic");
  const [full, setFull] = useState(false);

  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const typing = useRef<ReturnType<typeof setTimeout>>();
  const nextId = useRef(entries.length);

  // "visitor@souptik.dev:~$" is cut to "~$" on phones.
  const prompt = terminal.prompt.trim() || "$";
  const host = prompt.slice(0, prompt.lastIndexOf(":") + 1);
  const promptLabel = (
    <span className="cli-prompt">
      {host && <span className="cli-host">{host}</span>}
      {prompt.slice(host.length)}
    </span>
  );

  /** Does what a command does besides printing, and returns what its output needs. */
  function perform(name: Entry["command"], arg: string): string {
    switch (name) {
      case "theme":
        switchTheme();
        return otherTheme;
      case "colors": {
        const chosen = COLOR_SCHEMES.find((item) => item === arg.toLowerCase());
        if (chosen) setScheme(chosen);
        return chosen ?? "";
      }
      case "date":
        return new Date().toString();
      case "resume":
        window.open(personal.resume, "_blank", "noopener,noreferrer");
        return "";
      case "tour":
        if (!compact) return "";
        setTimeout(startTour, 350);
        return "Starting the tour.";
      default:
        return arg;
    }
  }

  function run(line: string) {
    const text = line.trim();
    setValue("");
    setRecalled(-1);
    if (!text) return;

    pulse();
    setHistory((past) => [text, ...past.filter((item) => item !== text)].slice(0, MAX_HISTORY));
    const { name, arg } = parseCommand(text, commands);
    if (name === "clear") {
      setEntries([]);
      setGreeting(false);
      return;
    }
    const entry = {
      id: nextId.current++,
      input: text.length > MAX_ECHO ? `${text.slice(0, MAX_ECHO).trim()}…` : text,
      command: name,
      arg: perform(name, arg),
    };
    setEntries((shown) => [...shown, entry].slice(-MAX_ENTRIES));
  }

  // Lets commands be typed from the output without rebuilding it on every keystroke.
  const latestRun = useRef(run);
  useEffect(() => {
    latestRun.current = run;
  });

  /** Runs a command as if the visitor had typed it. */
  const typeCommand = useCallback(
    (command: string) => {
      clearTimeout(typing.current);
      if (reduceMotion) {
        latestRun.current(command);
        return;
      }
      const type = (length: number) => {
        setValue(command.slice(0, length));
        typing.current =
          length < command.length
            ? setTimeout(type, KEY_MS, length + 1)
            : setTimeout(() => latestRun.current(command), 120);
      };
      type(1);
    },
    [reduceMotion],
  );
  useEffect(() => () => clearTimeout(typing.current), []);

  // Shows a new entry from its first line, rather than the end of a long answer.
  useEffect(() => {
    const newest = log.current?.lastElementChild;
    if (nextId.current <= 2 || !(newest instanceof HTMLElement)) return;
    log.current?.scrollTo({
      top: newest.offsetTop - 14,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [entries, reduceMotion]);

  useEffect(() => {
    if (!full) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setFull(false);
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [full]);

  const completions = [
    ...commands.map(({ name }) => name),
    `match ${exampleSkills(data)}`,
    ...COLOR_SCHEMES.map((item) => `colors ${item}`),
    `sudo hire ${personal.name.split(" ")[0].toLowerCase()}`,
    "git log",
  ];
  const completion = value
    ? (completions.find(
        (item) => item.length > value.length && item.startsWith(value.toLowerCase()),
      ) ?? "")
    : "";

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    const { key, ctrlKey, shiftKey, currentTarget } = event;
    if (key === "ArrowUp" || key === "ArrowDown") {
      event.preventDefault();
      const next = recalled + (key === "ArrowUp" ? 1 : -1);
      const position = Math.max(-1, Math.min(history.length - 1, next));
      setRecalled(position);
      setValue(history[position] ?? "");
      return;
    }
    const atEnd = currentTarget.selectionStart === value.length;
    if (completion && ((key === "Tab" && !shiftKey) || (key === "ArrowRight" && atEnd))) {
      event.preventDefault();
      setValue(value + completion.slice(value.length));
    } else if (ctrlKey && key.toLowerCase() === "l") {
      event.preventDefault();
      run("clear");
    }
  }

  /** Clicking next to the text puts the cursor in the prompt, as in a real terminal. */
  function onLogClick(event: React.MouseEvent) {
    const onControl = (event.target as Element).closest("a, button");
    if (onControl || String(getSelection()) || !matchMedia("(pointer: fine)").matches) return;
    input.current?.focus({ preventScroll: true });
  }

  const printed = useMemo(
    () =>
      entries.map(({ id, input: line, command, arg }) => {
        const Output = OUTPUT[command];
        return (
          <div key={id}>
            <p className="font-medium text-head [overflow-wrap:anywhere]">
              {promptLabel} {line}
            </p>
            <div className="cli-output">
              <Output arg={arg} />
            </div>
          </div>
        );
      }),
    // The prompt only changes together with the data, which is fixed for the visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entries],
  );

  const newest = entries[entries.length - 1];
  const actionLabel = full ? "Exit full screen" : "Full screen";

  return (
    <RunCommand.Provider value={typeCommand}>
      <div
        role="group"
        aria-label="Command line"
        data-size={compact ? "compact" : "roomy"}
        data-skin={scheme}
        data-full={full}
        className="cli window text-body"
      >
        <WindowBar title={terminal.windowTitle || "terminal"}>
          {compact ? (
            <Link href="/dev" className="window-action">
              <Maximize2 size={14} aria-hidden />
              <span className="max-desk:sr-only">
                Open<span className="sr-only"> the full terminal</span>
              </span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setFull(!full)}
              className="window-action"
            >
              {full ? <Minimize2 size={14} aria-hidden /> : <Maximize2 size={14} aria-hidden />}
              <span className="max-desk:sr-only">{actionLabel}</span>
            </button>
          )}
        </WindowBar>

        <div className="cli-panes">
          <div className="cli-screen">
            <div
              ref={log}
              role="log"
              aria-label="Terminal output"
              tabIndex={0}
              onClick={onLogClick}
              className="cli-log"
            >
              {greeting && (
                <div className="cli-output">
                  {terminal.welcomeMessage && (
                    <p className="cli-ok font-bold">{terminal.welcomeMessage}</p>
                  )}
                  <p>
                    Type{" "}
                    <button type="button" className="cli-link" onClick={() => typeCommand("help")}>
                      help
                    </button>{" "}
                    to see all available commands.
                  </p>
                </div>
              )}
              {printed}
            </div>

            <div role="group" aria-label="Common commands" className="cli-quick">
              {(compact ? QUICK_COMPACT : QUICK)
                .filter((name) => commands.some((command) => command.name === name))
                .map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => typeCommand(name)}
                    className="chip"
                  >
                    {name}
                  </button>
                ))}
            </div>

            <form
              className="cli-line"
              onSubmit={(event) => {
                event.preventDefault();
                clearTimeout(typing.current);
                run(value);
              }}
            >
              <label htmlFor={inputId}>
                {promptLabel}
                <span className="sr-only">Terminal command</span>
              </label>
              <span className="relative min-w-0 flex-1">
                <span aria-hidden className="cli-ghost">
                  <span className="invisible">{value}</span>
                  {completion.slice(value.length)}
                </span>
                <input
                  ref={input}
                  id={inputId}
                  value={value}
                  onChange={(event) => {
                    clearTimeout(typing.current);
                    setValue(event.target.value);
                    setRecalled(-1);
                  }}
                  onKeyDown={onKeyDown}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
                  placeholder="type a command"
                />
              </span>
            </form>
          </div>

          {!compact && (
            <nav aria-label="Commands" className="cli-side">
              {COMMAND_GROUPS.slice(0, 2).map((group) => (
                <div key={group}>
                  <p>{group}</p>
                  {commands
                    .filter((command) => command.group === group)
                    .map(({ name, summary }) => (
                      <button
                        key={name}
                        type="button"
                        data-on={newest?.command === name}
                        onClick={() => typeCommand(name)}
                        className="cli-side-row"
                      >
                        <b>{name}</b>
                        <span className="truncate">{summary}</span>
                      </button>
                    ))}
                </div>
              ))}
            </nav>
          )}
        </div>

        {!compact && (
          <div className="cli-status">
            <b>{personal.domain || personal.name}</b>
            <span className="truncate">{newest?.input ?? "ready"}</span>
            <span className="ml-auto font-sans">Tab completes, ↑ ↓ history, Ctrl+L clears</span>
          </div>
        )}
      </div>
    </RunCommand.Provider>
  );
}
