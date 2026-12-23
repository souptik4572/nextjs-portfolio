"use client";
import dynamic from "next/dynamic";

const TerminalSection = dynamic(() => import("@/components/TerminalSection"), {
  ssr: false,
  loading: () => (
    <div className="h-[500px] md:h-[600px] flex items-center justify-center bg-slate-100 dark:bg-[#1e1e2e]">
      <p className="font-mono text-muted text-sm animate-pulse">Loading terminal...</p>
    </div>
  ),
});

export default function TerminalWrapper() {
  return <TerminalSection />;
}
