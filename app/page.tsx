import { Fragment } from "react";
import { getPortfolioData } from "@/lib/getPortfolioData";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ImpactStrip from "@/components/ImpactStrip";
import Intro from "@/components/sections/Intro";
import Experience from "@/components/sections/Experience";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import Achievements from "@/components/sections/Achievements";
import Education from "@/components/sections/Education";
import Contact from "@/components/sections/Contact";
import NotableOffers from "@/components/sections/NotableOffers";
import ScrollToTop from "@/components/ScrollToTop";
import ScrollSpy from "@/components/ScrollSpy";
import { type SectionKey, getVisibleSections, isImpactEnabled } from "@/lib/data";

export interface SectionProps {
  sectionIndex?: number;
}

const SECTION_COMPONENTS: Record<SectionKey, React.ComponentType<SectionProps>> = {
  intro: Intro,
  experience: Experience,
  skills: Skills,
  projects: Projects,
  achievements: Achievements,
  notable_offers: NotableOffers,
  education: Education,
  contact: Contact,
};

export default async function Home() {
  const data = await getPortfolioData();
  const sections = getVisibleSections(data);
  const impactEnabled = isImpactEnabled(data.layout.section_order);

  return (
    <>
      <Navbar />
      {/* The hero has its own space for the floating navbar; other sections don't. */}
      <main className={`mx-auto max-w-6xl ${sections[0] === "intro" ? "" : "pt-10"}`}>
        {sections.map((section, index) => {
          const Section = SECTION_COMPONENTS[section];
          // The hero and its impact strip always sit on the plain page background.
          const isAlt = index % 2 === 1 && section !== "intro";
          return (
            <Fragment key={section}>
              <div className={isAlt ? "section-alt" : undefined}>
                <Section sectionIndex={index + 1} />
              </div>
              {/* Selected-impact counters sit directly under the hero.
                  Toggle its visibility from Admin → Layout Manager. */}
              {section === "intro" && impactEnabled && <ImpactStrip />}
            </Fragment>
          );
        })}
      </main>
      <Footer />
      <ScrollToTop />
      <ScrollSpy sectionIds={sections} />
    </>
  );
}
