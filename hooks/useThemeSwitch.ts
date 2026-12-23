import { useTheme } from "@/contexts/ThemeContext";
import { revealTheme } from "@/lib/siteMotion";

/** Theme switching for the public pages, with the circular reveal. */
export function useThemeSwitch() {
  const { theme, toggleTheme } = useTheme();
  return {
    theme,
    otherTheme: theme === "dark" ? "light" : "dark",
    switchTheme: () => revealTheme(toggleTheme),
  } as const;
}
