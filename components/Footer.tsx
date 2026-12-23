"use client";
import Link from "next/link";
import { Lock } from "lucide-react";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";

export default function Footer() {
  const { personal } = usePortfolioData();
  const profiles = [
    ...Object.values(personal.coding_profiles),
    { title: "LinkedIn", url: personal.linkedin },
  ].filter(({ url }) => url);

  return (
    <footer className="border-t border-line">
      <div className="wrap flex flex-wrap justify-between gap-x-8 gap-y-1 pb-7 pt-5 text-[15px]">
        <p className="flex items-center gap-1.5 py-2.5 text-muted">
          {[personal.name, personal.location].filter(Boolean).join(" · ")}
          <Link
            href="/admin/login"
            aria-label="Admin"
            tabIndex={-1}
            className="opacity-0 transition-opacity duration-300 hover:opacity-50"
          >
            <Lock size={10} />
          </Link>
        </p>
        <nav aria-label="Profiles" className="flex flex-wrap gap-x-6">
          {profiles.map(({ title, url }) => (
            <a
              key={title}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5"
            >
              {title}
            </a>
          ))}
          <Link href="/dev" className="py-2.5">
            Developer Terminal
          </Link>
        </nav>
      </div>
    </footer>
  );
}
