import { Fragment } from "react";
import Footer from "@/components/Footer";
import ImpactStrip from "@/components/ImpactStrip";
import Navbar from "@/components/Navbar";
import ScrollSpy from "@/components/ScrollSpy";
import SiteShell from "@/components/SiteShell";
import Tour from "@/components/Tour";
import Contact from "@/components/sections/Contact";
import Education from "@/components/sections/Education";
import Experience from "@/components/sections/Experience";
import Intro from "@/components/sections/Intro";
import NotableOffers from "@/components/sections/NotableOffers";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import { getPageSections, getSectionTitle, isImpactEnabled, type SectionKey } from "@/lib/data";
import { getPortfolioData } from "@/lib/getPortfolioData";

export interface SectionProps {
  /** Which section this is; also its id, for links such as /#projects. */
  section: SectionKey;
  /** 1-based number shown in the heading. */
  index: number;
}

const SECTION_COMPONENTS: Record<SectionKey, React.ComponentType<SectionProps>> = {
  intro: Intro,
  experience: Experience,
  skills: Skills,
  projects: Projects,
  achievements: Education,
  notable_offers: NotableOffers,
  education: Education,
  contact: Contact,
};

export default async function Home() {
  const data = await getPortfolioData();
  const sections = getPageSections(data);
  // The hero and the contact form have headings of their own, without a number.
  const numbered: SectionKey[] = sections.filter((section) => section !== "intro" && section !== "contact");
  const firstSection = sections.find((section) => section !== "intro");

  return (
    <SiteShell>
      {firstSection && (
        <a href={`#${firstSection}`} className="skip-link">
          Skip to {getSectionTitle(data, firstSection).toLowerCase()}
        </a>
      )}
      <Navbar />
      {/* The hero brings its own space at the top; other sections don't. */}
      <main className={sections[0] === "intro" ? undefined : "pt-16"}>
        {sections.map((section) => {
          const Section = SECTION_COMPONENTS[section];
          return (
            <Fragment key={section}>
              <Section section={section} index={numbered.indexOf(section) + 1} />
              {/* Counters directly under the hero. Admin → Layout Manager can hide them. */}
              {section === "intro" && isImpactEnabled(data.layout.section_order) && <ImpactStrip />}
            </Fragment>
          );
        })}
      </main>
      <Footer />
      <Tour />
      <ScrollSpy sectionIds={sections} />
    </SiteShell>
  );
}
