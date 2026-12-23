"use client";
import { useEffect, useRef } from "react";
import { attachSiteMotion } from "@/lib/siteMotion";

/** Frame of every public page: its background, base styles and decorative motion. */
export default function SiteShell({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (root.current) return attachSiteMotion(root.current);
  }, []);

  return (
    <div ref={root} className="site">
      <div aria-hidden className="site-backdrop" />
      <canvas aria-hidden className="traffic" />
      <div aria-hidden className="cursor-ring" />
      {children}
    </div>
  );
}
