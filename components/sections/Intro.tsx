"use client";
import { useEffect, useState } from "react";
import CommandLine from "@/components/terminal/CommandLine";
import { GuidePointer } from "@/components/Tour";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { getPageSections } from "@/lib/data";
import { getTourSeconds, getTourStops } from "@/lib/tour";
import { startTour, useTour } from "@/store/tourStore";

const TYPE_MS = 55;
const DELETE_MS = 28;
const READ_MS = 1800;

/** Ends a phrase with a full stop, unless it already has an ending. */
const sentence = (text: string) => text.trim().replace(/[^.!?…]$/, "$&.");

/** Types through the roles once and settles on the first, which is also what is there at first. */
function TypedRoles({ roles }: { roles: string[] }) {
  const reduceMotion = usePrefersReducedMotion();
  const [text, setText] = useState(roles[0]);

  useEffect(() => {
    if (reduceMotion || roles.length < 2) return;
    const queue = [...roles.slice(1), roles[0]];
    let word = roles[0];
    let length = word.length;
    let deleting = true;
    let timer: ReturnType<typeof setTimeout>;

    const step = () => {
      length += deleting ? -1 : 1;
      setText(word.slice(0, length));
      if (deleting && length === 0) {
        word = queue.shift()!;
        deleting = false;
      }
      if (!deleting && length === word.length) {
        if (queue.length === 0) return;
        deleting = true;
        timer = setTimeout(step, READ_MS);
        return;
      }
      timer = setTimeout(step, deleting ? DELETE_MS : TYPE_MS);
    };
    timer = setTimeout(step, READ_MS);
    return () => {
      clearTimeout(timer);
      setText(roles[0]);
    };
  }, [roles, reduceMotion]);

  return (
    <>
      <span className="sr-only">{roles.join(", ")}</span>
      {/* All roles share one grid cell, so the line is as tall as the longest and never jumps. */}
      <span aria-hidden className="grid">
        {roles.map((role) => (
          <span key={role} className="invisible col-start-1 row-start-1">
            {role}
          </span>
        ))}
        <span className="col-start-1 row-start-1">
          {text}
          <span className="caret" />
        </span>
      </span>
    </>
  );
}

function TourButton() {
  const data = usePortfolioData();
  const touring = useTour((state) => state.stop !== null);
  const stops = getTourStops(data);
  if (stops.length === 0) return null;

  return (
    <div className="relative mt-[18px] inline-block">
      <button
        type="button"
        onClick={startTour}
        className="chip !bg-background px-[18px] font-sans text-base"
      >
        Take the {getTourSeconds(stops)}-second tour
      </button>
      <span aria-hidden data-away={touring} className="guide guide-idle">
        <GuidePointer size={22} />
        <b>{data.personal.name.split(" ")[0]}</b>
      </span>
    </div>
  );
}

export default function Intro() {
  const data = usePortfolioData();
  const { personal } = data;
  const hasContactSection = getPageSections(data).includes("contact");
  const contactHref = hasContactSection ? "#contact" : personal.email && `mailto:${personal.email}`;

  return (
    <section
      id="intro"
      data-hint="click to send traffic"
      className="wrap pb-12 pt-[clamp(48px,7vw,88px)]"
    >
      <h1 className="display type-in text-[clamp(50px,9.2vw,112px)] leading-[0.98] tracking-[-0.045em] [font-stretch:118%] [overflow-wrap:anywhere]">
        <span aria-hidden className="font-mono text-[0.8em] font-normal text-accent">
          &gt;
        </span>{" "}
        {personal.name}
      </h1>

      <div className="enter-late mt-[clamp(28px,4vw,48px)] grid items-start gap-10 desk:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] desk:gap-14">
        <div>
          {personal.alternateRoles.length > 0 && (
            <p
              data-quiet
              className="text-[clamp(26px,3vw,36px)] font-semibold leading-[1.2] tracking-[-0.02em] text-head"
            >
              <TypedRoles roles={personal.alternateRoles} />
            </p>
          )}
          <p data-quiet className="mt-5 text-pretty text-[19px]">
            {personal.tagline} {personal.bio}
          </p>
          <p data-quiet className="mt-3.5 text-muted">
            {[personal.location, personal.availability].filter(Boolean).map(sentence).join(" ")}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {contactHref && (
              <a href={contactHref} className="btn btn-fill">
                Contact me
              </a>
            )}
            {personal.resume && (
              <a
                href={personal.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
              >
                Read resume
              </a>
            )}
          </div>
          <TourButton />
        </div>

        <CommandLine compact />
      </div>
    </section>
  );
}
