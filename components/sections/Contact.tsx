"use client";
import ContactForm from "@/components/ContactForm";
import ContactLinks from "@/components/ContactLinks";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import type { SectionProps } from "@/app/page";

export default function Contact({ sectionIndex }: SectionProps) {
  const { personal } = usePortfolioData();

  return (
    <section id="contact" className="px-gutter py-16">
      <SectionHeading index={sectionIndex} title="Get In Touch" />

      <div className="grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <Reveal>
          <p className="max-w-prose text-pretty text-lg leading-relaxed text-muted">
            {personal.contactBlurb}
          </p>
          <ContactLinks className="mt-6 lg:flex-col" />
        </Reveal>
        <Reveal delay={0.1}>
          <ContactForm idPrefix="contact" />
        </Reveal>
      </div>
    </section>
  );
}
