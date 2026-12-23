import { useEffect, useState, type RefObject } from "react";

/** Turns true the first time a good part of the element is on screen, and stays true. */
export function useSeen(ref: RefObject<Element>): boolean {
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.4 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  return seen;
}
