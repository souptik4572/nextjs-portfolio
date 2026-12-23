"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Moon, Search, Sun, Terminal } from "lucide-react";
import CommandPalette, { type CommandPaletteHandle } from "@/components/CommandPalette";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";
import { useThemeSwitch } from "@/hooks/useThemeSwitch";
import { getPageSections, SECTION_LABELS, type SectionKey } from "@/lib/data";
import { caseStudyPath, getCaseStudies, shortTitle } from "@/lib/projects";
import { useActiveSection } from "@/store/activeSectionStore";

const ICON_BUTTON = "chip !border-transparent flex items-center justify-center gap-2";

/** Section links with a highlight that slides to the section being read. */
function SectionLinks({ sections }: { sections: SectionKey[] }) {
	const active = useActiveSection((state) => state.active);
	const row = useRef<HTMLDivElement>(null);
	const [pill, setPill] = useState<React.CSSProperties>();

	useEffect(() => {
		if (!row.current) return;
		const place = () => {
			const link = row.current?.querySelector<HTMLElement>("[aria-current]");
			setPill(
				link
					? { opacity: 1, width: link.offsetWidth, transform: `translateX(${link.offsetLeft}px)` }
					: undefined,
			);
		};
		// Reports the size right away, and again when the font has loaded.
		const observer = new ResizeObserver(place);
		observer.observe(row.current);
		return () => observer.disconnect();
	}, [active]);

	return (
		<div ref={row} className="relative hidden items-center gap-0.5 desk:flex">
			<span aria-hidden className="nav-pill" style={pill} />
			{sections.map((section) => (
				<a
					key={section}
					href={`#${section}`}
					aria-current={section === active ? "location" : undefined}
					className="nav-link"
				>
					{SECTION_LABELS[section]}
				</a>
			))}
		</div>
	);
}

/** The same links behind a button on phones. A <details>, so it also opens without JavaScript. */
function PhoneMenu({ sections }: { sections: SectionKey[] }) {
	const menu = useRef<HTMLDetailsElement>(null);

	useEffect(() => {
		const close = () => menu.current?.removeAttribute("open");
		const onPointerDown = (event: PointerEvent) => {
			if (!menu.current?.contains(event.target as Node)) close();
		};
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key !== "Escape" || !menu.current?.open) return;
			close();
			menu.current.querySelector("summary")?.focus();
		};
		document.addEventListener("pointerdown", onPointerDown);
		document.addEventListener("keydown", onKeyDown);
		return () => {
			document.removeEventListener("pointerdown", onPointerDown);
			document.removeEventListener("keydown", onKeyDown);
		};
	}, []);

	return (
		<details ref={menu} className="nav-menu relative desk:hidden">
			<summary>Menu</summary>
			<div onClick={() => menu.current?.removeAttribute("open")}>
				{sections.map((section) => (
					<a key={section} href={`#${section}`} className="nav-link !text-base">
						{SECTION_LABELS[section]}
					</a>
				))}
			</div>
		</details>
	);
}

export default function Navbar() {
	const data = usePortfolioData();
	const pathname = usePathname();
	const { theme, otherTheme, switchTheme } = useThemeSwitch();
	const palette = useRef<CommandPaletteHandle>(null);
	const isHome = pathname === "/";
	const pageSections = getPageSections(data);
	const sections = pageSections.filter((section) => section !== "intro");
	const currentPage = (href: string) => (pathname === href ? "page" : undefined);

	useEffect(() => {
		if (!isHome) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
			event.preventDefault();
			palette.current?.open();
		};
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, [isHome]);

	const themeButton = (
		<button
			type="button"
			data-theme-toggle
			onClick={switchTheme}
			aria-label={`Switch to ${otherTheme} theme`}
			className={`${ICON_BUTTON} w-11 !px-0`}
		>
			{theme === "dark" ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
		</button>
	);

	return (
		<>
			<header className="sticky top-3 z-20 flex justify-center px-3 pt-3">
				<nav aria-label="Main" className="island">
					<Link
						href={isHome && pageSections.includes("intro") ? "#intro" : "/"}
						aria-label={`${data.personal.name}, home`}
						className="nav-home"
					>
						{data.personal.initials}/
					</Link>

					{isHome ? (
						<>
							<SectionLinks sections={sections} />
							<button
								type="button"
								onClick={() => palette.current?.open()}
								aria-label="Open command palette"
								className={ICON_BUTTON}
							>
								<Search size={18} aria-hidden />
								<kbd className="font-mono max-desk:hidden">⌘K</kbd>
							</button>
						</>
					) : (
						<>
							<Link href="/" className="nav-link max-[359px]:hidden">
								Home
							</Link>
							<Link href="/projects" aria-current={currentPage("/projects")} className="nav-link">
								Projects
							</Link>
							{getCaseStudies(data).map((project) => {
								const href = caseStudyPath(project)!;
								return (
									<Link
										key={href}
										href={href}
										aria-current={currentPage(href)}
										className="nav-link max-desk:hidden"
									>
										{shortTitle(project.title)}
									</Link>
								);
							})}
						</>
					)}

					{themeButton}
					<Link href="/dev" aria-current={currentPage("/dev")} className="nav-dev">
						<Terminal size={15} strokeWidth={2.2} aria-hidden />
						Dev
					</Link>
					{isHome && <PhoneMenu sections={sections} />}
					<span aria-hidden className="read-progress" />
				</nav>
			</header>
			{isHome && <CommandPalette ref={palette} />}
		</>
	);
}
