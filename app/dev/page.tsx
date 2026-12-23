import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import SiteShell from "@/components/SiteShell";
import CommandLine from "@/components/terminal/CommandLine";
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
    <SiteShell>
      <Navbar />
      <main className="wrap max-w-[1160px] pb-14 pt-[clamp(28px,4vw,48px)]">
        <h1 className="display enter text-[clamp(32px,4.6vw,54px)] leading-[1.05] tracking-[-0.035em] [font-stretch:114%]">
          <span aria-hidden className="font-mono text-[0.7em] font-normal text-accent">
            ~/
          </span>{" "}
          Developer Terminal
        </h1>
        <p data-quiet className="enter mb-7 mt-3.5 max-w-[760px] text-pretty text-lg">
          Explore my portfolio the hacker way. Type{" "}
          <strong className="font-mono text-[0.92em] font-semibold text-accent">help</strong> to get
          started, or click any command.
        </p>
        <div className="enter-late">
          <CommandLine />
        </div>
      </main>
    </SiteShell>
  );
}
