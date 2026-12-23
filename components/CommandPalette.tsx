"use client";
import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import Link from "next/link";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { useThemeSwitch } from "@/hooks/useThemeSwitch";
import { getPageSections, getSectionTitle } from "@/lib/data";
import { caseStudyPath, getCaseStudies, shortTitle } from "@/lib/projects";
import { startTour } from "@/store/tourStore";

export interface CommandPaletteHandle {
  open: () => void;
}

interface Row {
  label: string;
  kind: "Section" | "Page" | "Link" | "Action";
  href?: string;
  run?: () => void;
}

/** Search box over everything a visitor can jump to or do from the home page. */
const CommandPalette = forwardRef<CommandPaletteHandle>(function CommandPalette(_, ref) {
  const data = usePortfolioData();
  const { otherTheme, switchTheme } = useThemeSwitch();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const { personal } = data;

  const close = () => dialog.current?.close();
  useImperativeHandle(ref, () => ({
    open() {
      if (dialog.current?.open) return;
      setQuery("");
      setCopied(false);
      dialog.current?.showModal();
    },
  }));

  const sections: Row[] = getPageSections(data)
    .filter((key) => key !== "intro")
    .map((key) => ({ label: getSectionTitle(data, key), kind: "Section", href: `#${key}` }));
  const links: Row[] = [
    { label: "Resume", url: personal.resume },
    ...Object.values(personal.coding_profiles).map(({ title, url }) => ({ label: title, url })),
    { label: "LinkedIn", url: personal.linkedin },
  ]
    .filter(({ url }) => url)
    .map(({ label, url }) => ({ label, kind: "Link", href: url }));

  const rows: Row[] = [
    ...sections,
    {
      label: "Take the tour",
      kind: "Action",
      run: () => {
        close();
        startTour();
      },
    },
    { label: "Developer Terminal", kind: "Page", href: "/dev" },
    { label: "All projects", kind: "Page", href: "/projects" },
    ...getCaseStudies(data).map(
      (project): Row => ({
        label: `${shortTitle(project.title)} case study`,
        kind: "Page",
        href: caseStudyPath(project),
      }),
    ),
    ...links,
    ...(personal.email
      ? [
          {
            label: copied ? "Email address copied" : "Copy email address",
            kind: "Action" as const,
            run: () => {
              navigator.clipboard?.writeText(personal.email).then(
                () => setCopied(true),
                // Not allowed to copy: writing an email is the next best thing.
                () => window.location.assign(`mailto:${personal.email}`),
              );
            },
          },
        ]
      : []),
    {
      label: `Use ${otherTheme} theme`,
      kind: "Action",
      run: () => {
        close();
        switchTheme();
      },
    },
  ];
  const search = query.trim().toLowerCase();
  const results = rows.filter(({ label, kind }) =>
    `${label} ${kind}`.toLowerCase().includes(search),
  );

  /** Up and down move between the box and the results. */
  function onKeyDown(event: React.KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const stops = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>("input, .palette-row"),
    );
    const step = event.key === "ArrowDown" ? 1 : -1;
    const next = stops.indexOf(document.activeElement as HTMLElement) + step;
    stops[(next + stops.length) % stops.length].focus();
  }

  return (
    <dialog
      ref={dialog}
      aria-label="Command palette"
      className="palette"
      onKeyDown={onKeyDown}
      // The dialog has no padding, so a click on the element itself is on its backdrop.
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <form
        className="flex items-center gap-2.5 border-b border-line bg-chrome px-[18px]"
        onSubmit={(event) => {
          event.preventDefault();
          dialog.current?.querySelector<HTMLElement>(".palette-row")?.click();
        }}
      >
        <span aria-hidden className="font-mono font-medium text-accent">
          &gt;
        </span>
        <input
          aria-label="Search commands"
          autoComplete="off"
          placeholder="Where to?"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-14 min-w-0 flex-1 bg-transparent font-medium text-head placeholder:text-muted"
        />
      </form>
      <div className="max-h-[min(380px,60vh)] overflow-y-auto p-2">
        {results.map(({ label, kind, href, run }) => {
          const content = (
            <>
              {label}
              <span className="text-sm text-muted">{kind}</span>
            </>
          );
          if (run) {
            return (
              <button key={label} type="button" onClick={run} className="palette-row">
                {content}
              </button>
            );
          }
          return kind === "Page" ? (
            <Link key={label} href={href!} onClick={close} className="palette-row">
              {content}
            </Link>
          ) : (
            <a
              key={label}
              href={href}
              onClick={close}
              className="palette-row"
              {...(kind === "Link" && { target: "_blank", rel: "noopener noreferrer" })}
            >
              {content}
            </a>
          );
        })}
        {results.length === 0 && (
          <p className="p-3.5 text-muted">Nothing matches. Try projects, resume or theme.</p>
        )}
      </div>
    </dialog>
  );
});

export default CommandPalette;
