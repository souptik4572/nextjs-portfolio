"use client";
import { useState } from "react";
import CompanyLogo from "@/components/CompanyLogo";
import SectionHeading from "@/components/SectionHeading";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import type { SectionProps } from "@/app/page";
import { getSectionTitle, type OfferEntry } from "@/lib/data";

/** Up to this many cards fit on screen together, so there is nothing to scroll. */
const MAX_STATIC_OFFERS = 3;
/** Width of a card with the gap beside it. */
const CARD_PX = 290;
const SECONDS_PER_CARD = 5.5;

function OfferCard({ offer, isCopy }: { offer: OfferEntry; isCopy: boolean }) {
  const { company, companyLogo, companyUrl, role, period } = offer;
  const className =
    "block h-full w-[270px] rounded-xl border border-line bg-panel p-[22px] transition-colors duration-200";
  const content = (
    <>
      <span className="flex items-center gap-3">
        <CompanyLogo src={companyLogo} company={company} size={40} />
        <strong className="truncate text-lg font-semibold text-head">{company}</strong>
      </span>
      <span className="mt-[18px] block text-[15px] leading-normal text-body">
        {role}
        <br />
        <span className="text-muted">{period}</span>
      </span>
    </>
  );

  return companyUrl ? (
    <a
      href={companyUrl}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={isCopy ? -1 : undefined}
      className={`${className} no-underline hover:border-accent`}
    >
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
}

function OfferList({ isCopy = false }: { isCopy?: boolean }) {
  return (
    <ul aria-hidden={isCopy || undefined} className="flex gap-5 px-2.5 py-1">
      {Object.entries(usePortfolioData().notable_offers).map(([id, offer]) => (
        <li key={id}>
          <OfferCard offer={offer} isCopy={isCopy} />
        </li>
      ))}
    </ul>
  );
}

export default function NotableOffers({ section, index }: SectionProps) {
  const data = usePortfolioData();
  const reduceMotion = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const count = Object.keys(data.notable_offers).length;
  const moves = count > MAX_STATIC_OFFERS;

  return (
    <section id={section} className="pb-section">
      <div className="wrap">
        <SectionHeading index={index} title={getSectionTitle(data, section)}>
          {moves && !reduceMotion && (
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              data-on={paused}
              className="chip desk:ml-auto"
            >
              {paused ? "Play" : "Pause"}
              <span className="sr-only"> the list of offers</span>
            </button>
          )}
        </SectionHeading>
      </div>

      {moves ? (
        <div
          data-paused={paused}
          className="belt"
          style={
            {
              // One copy has to fill the belt, or a gap would show before the list repeats.
              "--belt-width": `${count * CARD_PX}px`,
              "--belt-duration": `${count * SECONDS_PER_CARD}s`,
            } as React.CSSProperties
          }
        >
          <div className="belt-track">
            <OfferList />
            <OfferList isCopy />
          </div>
        </div>
      ) : (
        <div className="wrap [&>ul]:flex-wrap [&>ul]:px-0">
          <OfferList />
        </div>
      )}
    </section>
  );
}
