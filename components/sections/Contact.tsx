"use client";
import ContactForm from "@/components/ContactForm";
import WindowBar from "@/components/WindowBar";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import type { SectionProps } from "@/app/page";

export default function Contact({ section }: SectionProps) {
  const { personal } = usePortfolioData();
  const linkClass = "inline-block py-[9px] text-lg font-semibold [overflow-wrap:anywhere]";

  return (
    <section id={section} className="wrap pb-[clamp(56px,7vw,88px)]">
      <div className="grid items-start gap-10 desk:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] desk:gap-14">
        <div>
          <h2 className="display text-balance text-[clamp(36px,5vw,60px)] leading-[1.04] tracking-[-0.035em] [font-stretch:112%]">
            {personal.contactHeading || "Get in touch"}
          </h2>
          {personal.contactBlurb && (
            <p className="mt-5 max-w-[420px] text-pretty text-lg">{personal.contactBlurb}</p>
          )}
          <div className="mt-6 flex flex-col items-start">
            {personal.email && (
              <a href={`mailto:${personal.email}`} className={linkClass}>
                {personal.email}
              </a>
            )}
            {personal.linkedin && (
              <a
                href={personal.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                {personal.name.split(" ")[0]} on LinkedIn
              </a>
            )}
          </div>
        </div>
        <div className="window reveal">
          <WindowBar title="new-message" />
          <div className="p-[clamp(20px,3vw,30px)]">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
