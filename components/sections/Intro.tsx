"use client";
import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { TypeAnimation } from "react-type-animation";
import { FileText, Linkedin, Mail, MapPin } from "lucide-react";
import Image from "next/image";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { buildDefaultHeroMeta } from "@/lib/data";
import Modal from "@/components/Modal";
import ContactForm from "@/components/ContactForm";
import ContactLinks from "@/components/ContactLinks";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: "easeOut" },
  }),
};

/** Shared entrance animation; `step` staggers the hero top to bottom. */
const enter = (step: number) => ({
  custom: step,
  variants: fadeUp,
  initial: "hidden",
  animate: "visible",
});

/**
 * Types through the roles one by one. All of them are also laid out invisibly in
 * the same grid cell, so the line is as tall as the longest and never jumps.
 */
function RotatingRoles({ roles }: { roles: string[] }) {
  const reduceMotion = usePrefersReducedMotion();

  return (
    <>
      <span className="sr-only">{roles.join(", ")}</span>
      <span aria-hidden className="grid">
        {roles.map((role) => (
          <span key={role} className="invisible col-start-1 row-start-1">
            {role}
          </span>
        ))}
        <span className="col-start-1 row-start-1">
          {roles.length > 1 && !reduceMotion ? (
            <TypeAnimation
              sequence={roles.flatMap((role) => [role, 2000])}
              wrapper="span"
              speed={50}
              repeat={Infinity}
              preRenderFirstString
            />
          ) : (
            roles[0]
          )}
        </span>
      </span>
    </>
  );
}

function ProfileLink({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <li>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium text-muted transition-colors hover:border-accent/50 hover:text-accent"
      >
        {icon}
        {label}
      </a>
    </li>
  );
}

export default function Intro() {
  const { personal } = usePortfolioData();
  const codingProfiles = Object.values(personal.coding_profiles);
  const heroMeta = personal.heroMeta?.length
    ? personal.heroMeta
    : buildDefaultHeroMeta(personal.location).filter((cell) => cell.value);
  const locationInMeta = heroMeta.some((cell) => cell.value === personal.location);
  const [contactOpen, setContactOpen] = useState(false);
  const closeContact = useCallback(() => setContactOpen(false), []);

  return (
    <section
      id="intro"
      className="flex min-h-[88svh] flex-col justify-center px-gutter pb-10 pt-24 sm:pt-28"
    >
      <motion.div {...enter(0)} className="mb-5">
        <span className="inline-flex items-center gap-2.5 rounded-full border border-line bg-surface px-4 py-1.5 font-mono text-sm text-muted">
          <span className="intro-pulse-dot h-2 w-2 rounded-full bg-accent [animation:intro-pulse-ring_2.4s_ease-out_infinite]" />
          Hi, my name is
        </span>
      </motion.div>

      <motion.h1
        {...enter(1)}
        className="flex gap-3 text-5xl font-semibold leading-[1.05] text-foreground sm:gap-5 sm:text-7xl lg:text-8xl"
      >
        <span aria-hidden className="font-mono font-normal text-accent">
          &gt;
        </span>
        {personal.name}
      </motion.h1>

      {personal.alternateRoles.length > 0 && (
        <motion.p
          {...enter(2)}
          className="mt-3 font-heading text-2xl font-medium leading-tight text-accent sm:text-4xl lg:text-5xl"
        >
          <RotatingRoles roles={personal.alternateRoles} />
        </motion.p>
      )}

      <motion.p
        {...enter(3)}
        className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted"
      >
        {personal.bio}
      </motion.p>

      <motion.div {...enter(4)} className="mt-7 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setContactOpen(true)}
          className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-accent-fill px-6 font-medium text-white transition-opacity hover:opacity-90"
        >
          <Mail size={18} aria-hidden /> Contact me
        </button>
        {personal.resume && (
          <a
            href={personal.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-line bg-surface px-6 font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent"
          >
            <FileText size={18} aria-hidden /> Resume
          </a>
        )}
      </motion.div>

      {(personal.linkedin || codingProfiles.length > 0) && (
        <motion.ul {...enter(5)} aria-label="Profiles" className="mt-5 flex flex-wrap gap-2">
          {personal.linkedin && (
            <ProfileLink
              href={personal.linkedin}
              label="LinkedIn"
              icon={<Linkedin size={16} aria-hidden />}
            />
          )}
          {codingProfiles.map((profile) => (
            <ProfileLink
              key={profile.url}
              href={profile.url}
              label={profile.title}
              icon={
                profile.image && (
                  <Image src={profile.image} alt="" width={16} height={16} className="dark:invert" />
                )
              }
            />
          ))}
        </motion.ul>
      )}

      {personal.location && !locationInMeta && (
        <motion.p {...enter(6)} className="mt-5 flex items-center gap-2 text-muted">
          <MapPin size={16} aria-hidden /> {personal.location}
        </motion.p>
      )}

      {/* Hero meta bar — Role / Experience / Based in / Stack.
          Editable in Admin → Intro; falls back to starter cells. */}
      {heroMeta.length > 0 && (
        <motion.dl
          {...enter(7)}
          className="mt-10 flex flex-wrap gap-px overflow-hidden border-y border-line bg-line"
        >
          {heroMeta.map((cell, i) => (
            <div
              key={`${cell.label}-${i}`}
              className="min-w-[45%] flex-1 bg-background py-5 pr-4 max-md:even:pl-4 md:min-w-[10rem] md:px-5 md:first:pl-0"
            >
              <dt className="font-mono text-xs uppercase tracking-wider text-subtle">
                {cell.label}
              </dt>
              <dd className="mt-2 font-heading text-lg font-medium leading-snug text-foreground">
                {cell.value}
              </dd>
              {cell.detail && (
                <dd className="mt-1 text-sm leading-snug text-muted">{cell.detail}</dd>
              )}
            </div>
          ))}
        </motion.dl>
      )}

      <Modal open={contactOpen} onClose={closeContact} title="Send me a message">
        <ContactForm idPrefix="intro" />
        <ContactLinks className="mt-6 border-t border-line pt-4 text-sm" />
      </Modal>
    </section>
  );
}
