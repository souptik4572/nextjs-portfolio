import { create } from "zustand";
import type { SectionKey } from "@/lib/data";

/** The home-page section being read. Set by ScrollSpy, highlighted by the Navbar. */
export const useActiveSection = create<{ active?: SectionKey }>(() => ({}));
