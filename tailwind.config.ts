import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class", // Enable class-based dark mode
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: "var(--font-body)",
        heading: "var(--font-body)",
        mono: "var(--font-mono)",
      },
      spacing: {
        // Space below each section of the public pages.
        section: "clamp(48px, 9vw, 112px)",
      },
      screens: {
        // From this width the public pages use their side-by-side layouts.
        desk: "861px",
      },
      // Tokens from app/site.css, which switch with the theme.
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        head: "var(--head)",
        body: "var(--body)",
        muted: "var(--muted)",
        line: "var(--line)",
        edge: "var(--edge)",
        rest: "var(--rest)",
        panel: "var(--panel)",
        chrome: "var(--chrome)",
        accent: "var(--accent)",
        fill: "var(--fill)",
        soft: "var(--soft)",
      },
    },
  },
  plugins: [],
};
export default config;
