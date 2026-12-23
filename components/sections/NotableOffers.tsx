"use client";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import type { OfferEntry } from "@/lib/data";
import CompanyLogo from "@/components/CompanyLogo";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import type { SectionProps } from "@/app/page";

/** Up to this many cards fit on screen together, so there is nothing to scroll. */
const MAX_STATIC_OFFERS = 3;

function OfferCard({ offer, isCopy = false }: { offer: OfferEntry; isCopy?: boolean }) {
  const className =
    "flex w-[280px] flex-none flex-col gap-5 rounded-xl border border-line bg-surface p-6 transition-colors duration-300";
  const content = (
    <>
      <span className="flex items-center gap-3">
        <CompanyLogo src={offer.companyLogo} company={offer.company} size={40} />
        <span className="truncate font-heading text-lg font-medium text-foreground">
          {offer.company}
        </span>
      </span>
      <span>
        <span className="block truncate text-muted">{offer.role}</span>
        {offer.period && (
          <span className="mt-1 block font-mono text-sm text-subtle">{offer.period}</span>
        )}
      </span>
    </>
  );

  return offer.companyUrl ? (
    <a
      href={offer.companyUrl}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={isCopy ? -1 : undefined}
      className={`${className} hover:border-accent/60`}
    >
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
}

export default function NotableOffers({ sectionIndex }: SectionProps) {
  const offers = Object.entries(usePortfolioData().notable_offers);

  return (
    <section id="notable_offers" className="overflow-hidden px-gutter py-16">
      <SectionHeading
        index={sectionIndex}
        title="Notable Offers"
        blurb="Companies that have extended offers across multiple cycles — a snapshot of how the market has valued my work."
      />

      <Reveal>
        {offers.length <= MAX_STATIC_OFFERS ? (
          <ul className="flex flex-wrap gap-5">
            {offers.map(([id, offer]) => (
              <li key={id}>
                <OfferCard offer={offer} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="marquee hide-scrollbar -mx-gutter">
            <div
              className="marquee-track flex w-max"
              // Scaled to the card count so the speed stays constant.
              style={{ "--marquee-duration": `${offers.length * 5}s` } as React.CSSProperties}
            >
              {/* The second copy only exists to make the loop seamless. */}
              {[false, true].map((isCopy) => (
                <ul
                  key={String(isCopy)}
                  aria-hidden={isCopy || undefined}
                  className={`flex gap-5 pr-5 ${isCopy ? "marquee-copy" : ""}`}
                >
                  {offers.map(([id, offer]) => (
                    <li key={id}>
                      <OfferCard offer={offer} isCopy={isCopy} />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        )}
      </Reveal>
    </section>
  );
}
