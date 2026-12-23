import type { Metadata } from "next";
import TerminalWrapper from "@/components/TerminalWrapper";
import Navbar from "@/components/Navbar";
import { getPortfolioData } from "@/lib/getPortfolioData";

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = await getPortfolioData();
  return {
    title: meta.devTitle,
    description: meta.devDescription,
  };
}

export default function DevPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-screen max-w-5xl px-gutter pb-10 pt-24">
        <h1 className="text-3xl font-semibold text-foreground md:text-4xl">
          <span aria-hidden className="mr-2 font-mono text-xl font-normal text-accent">
            ~/
          </span>
          Developer Terminal
        </h1>
        <p className="mb-6 mt-2 text-muted">
          Explore my portfolio the hacker way. Type{" "}
          <code className="rounded bg-accent/10 px-1.5 py-0.5 text-sm text-accent">help</code> to
          see every command, or <code className="rounded bg-accent/10 px-1.5 py-0.5 text-sm text-accent">ls</code>{" "}
          to list the sections.
        </p>

        <div className="macos-shadow overflow-hidden rounded-xl border border-line">
          <TerminalWrapper />
        </div>
      </main>
    </>
  );
}
