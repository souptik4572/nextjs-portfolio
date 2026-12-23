"use client";
import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Sun, Moon, Terminal } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { useOverlay } from "@/hooks/useOverlay";
import { getVisibleSections } from "@/lib/data";
import { useActiveSection } from "@/store/activeSectionStore";

/* Use <Link> for route changes, plain <a> for same-page hash scrolls */
function NavAnchor({ href, ...props }: React.ComponentProps<"a"> & { href: string }) {
	return href.startsWith("#") ? <a href={href} {...props} /> : <Link href={href} {...props} />;
}

const NAV_LABELS: Record<string, string> = {
	intro: "Home",
	experience: "Experience",
	skills: "Skills",
	projects: "Projects",
	notable_offers: "Offers",
	achievements: "Achievements",
	education: "Education",
	contact: "Contact",
};

/** Width from which every link fits in the pill; matches the `lg:` classes below. */
const DESKTOP_QUERY = "(min-width: 1024px)";
const ICON_BUTTON =
	"grid h-10 w-10 place-items-center rounded-xl text-muted transition-colors hover:bg-accent/10 hover:text-accent";

export default function Navbar() {
	const [scrolled, setScrolled] = useState(false);
	const [menuOpen, setMenuOpen] = useState(false);
	const headerRef = useRef<HTMLElement>(null);
	const { theme, toggleTheme } = useTheme();
	const portfolioData = usePortfolioData();
	const sections = useMemo(() => getVisibleSections(portfolioData), [portfolioData]);
	const activeSection = useActiveSection((state) => state.active);
	const isHome = usePathname() === "/";
	const sectionHref = (section: string) => (isHome ? `#${section}` : `/#${section}`);

	const closeMenu = useCallback(() => setMenuOpen(false), []);
	useOverlay(menuOpen, closeMenu, headerRef);

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 20);
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	// Rotating a tablet can switch to the desktop nav while the menu is open.
	useEffect(() => {
		const desktop = window.matchMedia(DESKTOP_QUERY);
		desktop.addEventListener("change", closeMenu);
		return () => desktop.removeEventListener("change", closeMenu);
	}, [closeMenu]);

	return (
		<motion.header
			ref={headerRef}
			initial={{ y: -80, opacity: 0 }}
			animate={{ y: 0, opacity: 1 }}
			transition={{ duration: 0.5, delay: 0.2 }}
			className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center"
		>
			{/* Floating island navbar — stays above the mobile menu so the toggle can close it. */}
			<nav
				aria-label="Main"
				className={`pointer-events-auto relative z-10 mt-3 inline-flex items-center gap-1 rounded-2xl border px-2 py-1 backdrop-blur-xl transition-colors duration-500 ${
					scrolled || menuOpen
						? "macos-shadow border-line bg-background/85"
						: "border-line/60 bg-background/50"
				}`}
			>
				{/* Logo */}
				<NavAnchor
					href={sectionHref("intro")}
					onClick={closeMenu}
					aria-label="Home"
					className="shrink-0 rounded-xl px-3 py-2 font-mono text-sm font-medium text-accent transition-colors hover:bg-accent/10"
				>
					{portfolioData.personal.initials}
					<span className="text-subtle">/</span>
				</NavAnchor>

				{/* Desktop nav links */}
				<ul className="mx-1 hidden items-center gap-0.5 border-x border-line px-2 lg:flex">
					{sections.map((section) => {
						const isActive = section === activeSection;
						return (
							<li key={section}>
								<NavAnchor
									href={sectionHref(section)}
									aria-current={isActive ? "location" : undefined}
									className={`block whitespace-nowrap rounded-xl px-2.5 py-2 text-sm font-medium transition-colors ${
										isActive
											? "bg-accent/10 text-accent"
											: "text-muted hover:bg-accent/10 hover:text-accent"
									}`}
								>
									{NAV_LABELS[section]}
								</NavAnchor>
							</li>
						);
					})}
				</ul>

				{/* Theme toggle */}
				<button
					type="button"
					onClick={toggleTheme}
					className={ICON_BUTTON}
					aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
				>
					{theme === "dark" ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
				</button>

				{/* Developers link */}
				<Link
					href="/dev"
					className="hidden items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium text-accent transition-colors hover:bg-accent/10 lg:flex"
				>
					<Terminal size={16} aria-hidden />
					Dev
				</Link>

				{/* Mobile menu button */}
				<button
					type="button"
					onClick={() => setMenuOpen((open) => !open)}
					className={`${ICON_BUTTON} lg:hidden`}
					aria-label={menuOpen ? "Close menu" : "Open menu"}
					aria-expanded={menuOpen}
					aria-controls="mobile-menu"
				>
					{menuOpen ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
				</button>
			</nav>

			{/* Mobile menu */}
			<AnimatePresence>
				{menuOpen && (
					<motion.div
						key="backdrop"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={closeMenu}
						className="pointer-events-auto fixed inset-0 bg-black/60 backdrop-blur-sm lg:hidden"
					/>
				)}
				{menuOpen && (
					<motion.nav
						key="panel"
						id="mobile-menu"
						aria-label="Mobile"
						initial={{ x: "100%" }}
						animate={{ x: 0 }}
						exit={{ x: "100%" }}
						transition={{ type: "tween", duration: 0.25 }}
						className="pointer-events-auto fixed inset-y-0 right-0 flex w-[80vw] max-w-sm flex-col gap-1 overflow-y-auto border-l border-line bg-background px-5 pb-8 pt-24 lg:hidden"
					>
						{sections.map((section, i) => {
							const isActive = section === activeSection;
							return (
								<NavAnchor
									key={section}
									href={sectionHref(section)}
									onClick={closeMenu}
									aria-current={isActive ? "location" : undefined}
									className={`flex min-h-12 items-center gap-3 rounded-xl px-4 text-lg font-medium transition-colors ${
										isActive ? "bg-accent/10 text-accent" : "text-foreground hover:bg-accent/10"
									}`}
								>
									<span aria-hidden className="font-mono text-sm text-accent">
										{String(i + 1).padStart(2, "0")}.
									</span>
									{NAV_LABELS[section]}
								</NavAnchor>
							);
						})}
						<Link
							href="/dev"
							onClick={closeMenu}
							className="mt-3 flex min-h-12 items-center gap-3 border-t border-line px-4 pt-3 text-lg font-medium text-accent"
						>
							<Terminal size={18} aria-hidden />
							Developer terminal
						</Link>
					</motion.nav>
				)}
			</AnimatePresence>
		</motion.header>
	);
}
