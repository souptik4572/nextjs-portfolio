"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";

/** Part of a long form that starts closed. Opens by itself when something in it needs fixing. */
export default function FormGroup({
  title,
  description,
  hasError,
  children,
}: {
  title: string;
  description: string;
  hasError: boolean;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <details
      open={isOpen || hasError}
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
      className="group/form rounded-xl border border-black/[0.08] dark:border-white/[0.08]"
    >
      <summary className="flex items-center gap-2.5 px-3.5 py-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <ChevronRight
          size={15}
          className="shrink-0 text-slate-400 transition-transform group-open/form:rotate-90"
        />
        <span>
          <span className="block text-[13px] font-semibold text-slate-800 dark:text-slate-100">
            {title}
          </span>
          <span className="block text-[12px] text-slate-500 dark:text-slate-400">{description}</span>
        </span>
      </summary>
      <div className="space-y-4 px-3.5 pb-4 pt-1">{children}</div>
    </details>
  );
}
