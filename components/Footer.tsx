"use client";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { Mail, Github, Linkedin, FileText, Lock } from "lucide-react";
import Link from "next/link";

export default function Footer() {
  const portfolioData = usePortfolioData();
  const { personal } = portfolioData;

  const socialLinks = [
    { label: "Email", href: personal.email && `mailto:${personal.email}`, icon: Mail },
    { label: "GitHub", href: personal.coding_profiles.github?.url, icon: Github },
    { label: "LinkedIn", href: personal.linkedin, icon: Linkedin },
    { label: "Resume", href: personal.resume, icon: FileText },
  ].filter((link) => link.href);

  return (
    <footer className="mt-10 border-t border-line px-gutter py-10">
      <div className="max-w-6xl mx-auto flex flex-col items-center gap-5">
        {/* Social icons */}
        <div className="flex items-center gap-4">
          {socialLinks.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              {...(label === "Email" ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              aria-label={label}
              title={label}
              className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-muted transition-colors hover:border-accent/50 hover:text-accent"
            >
              <Icon size={18} aria-hidden />
            </a>
          ))}
        </div>

        {/* Built with */}
        <p className="text-center font-mono text-sm text-subtle">
          Built with Next.js · Tailwind · Framer Motion
        </p>

        {/* Copyright */}
        <p className="flex items-center gap-1.5 text-sm text-subtle">
          © {new Date().getFullYear()} {personal.name}
          <Link
            href="/admin/login"
            aria-label="Admin"
            className="opacity-0 transition-opacity duration-300 hover:opacity-50"
            tabIndex={-1}
          >
            <Lock size={10} strokeWidth={2} />
          </Link>
        </p>
      </div>
    </footer>
  );
}
