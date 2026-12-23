"use client";
import { useEffect } from "react";
import type { SectionKey } from "@/lib/data";
import { useActiveSection } from "@/store/activeSectionStore";

/** Where the visitor is assumed to be reading, as a fraction of the viewport height. */
const READING_LINE = 0.4;
const HASH_DELAY_MS = 150;

function sectionBeingRead(sectionIds: SectionKey[]): SectionKey | undefined {
  const { innerHeight, scrollY } = window;
  // The last section may be too short to ever reach the line.
  if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
    return sectionIds[sectionIds.length - 1];
  }
  let current: SectionKey | undefined = sectionIds[0];
  for (const id of sectionIds) {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    if (top !== undefined && top <= innerHeight * READING_LINE) current = id;
  }
  return current;
}

/**
 * Tracks which section is being read, for the navbar highlight and the URL hash
 * (e.g. /#projects).
 *
 * Positions are compared with a fixed line rather than how much of a section is
 * visible: a section taller than the screen is never mostly visible, and short
 * ones share the screen with their neighbours.
 */
export default function ScrollSpy({ sectionIds }: { sectionIds: SectionKey[] }) {
  useEffect(() => {
    let frame = 0;
    let hashTimer: ReturnType<typeof setTimeout>;

    const update = () => {
      frame = 0;
      useActiveSection.setState({ active: sectionBeingRead(sectionIds) });
    };

    const updateHash = () => {
      const id = sectionBeingRead(sectionIds);
      const hash = !id || id === sectionIds[0] ? "" : `#${id}`;
      const { hash: currentHash, pathname, search } = window.location;
      if (currentHash !== hash) {
        // replaceState keeps scrolling out of the browser history, and passing
        // the current state through leaves the router's own data intact.
        window.history.replaceState(window.history.state, "", pathname + search + hash);
      }
    };

    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
      // Wait for scrolling to settle; browsers rate-limit history updates.
      clearTimeout(hashTimer);
      hashTimer = setTimeout(updateHash, HASH_DELAY_MS);
    };

    // Arriving from another page (e.g. /projects → /#skills), the router looks for the
    // section while the loading skeleton is still up, and stays at the top instead.
    if (window.scrollY === 0 && window.location.hash) {
      const target = document.getElementById(window.location.hash.slice(1));
      target?.scrollIntoView({ behavior: "instant" });
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(hashTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
      useActiveSection.setState({ active: undefined });
    };
  }, [sectionIds]);

  return null;
}
