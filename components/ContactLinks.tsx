"use client";
import { Linkedin, Mail } from "lucide-react";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";

/** Direct ways to get in touch, for visitors who would rather not use the form. */
export default function ContactLinks({ className = "" }: { className?: string }) {
  const { personal } = usePortfolioData();
  const linkClass =
    "inline-flex items-center gap-2 py-1.5 text-muted transition-colors hover:text-accent";

  return (
    <div className={`flex flex-wrap gap-x-6 gap-y-1 ${className}`}>
      {personal.email && (
        <a href={`mailto:${personal.email}`} className={linkClass}>
          <Mail size={16} aria-hidden className="shrink-0" />
          <span className="break-all">{personal.email}</span>
        </a>
      )}
      {personal.linkedin && (
        <a href={personal.linkedin} target="_blank" rel="noopener noreferrer" className={linkClass}>
          <Linkedin size={16} aria-hidden className="shrink-0" />
          LinkedIn
        </a>
      )}
    </div>
  );
}
