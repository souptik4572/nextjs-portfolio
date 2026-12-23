import { flushSync } from "react-dom";

/**
 * Decorative motion of the public pages: traffic on the hero grid, the ring around the
 * pointer, buttons and cards that lean towards it, and the pointer that guides the tour.
 *
 * One animation loop drives all of it and stops as soon as nothing moves. It finds its
 * elements by class and `data-*` attribute, so a page without one of them simply goes
 * without that effect. Styles are in app/site.css.
 */

/** Grid spacing; the same as `.site-backdrop`. */
const CELL = 64;
/** How far from the pointer traffic speeds up. */
const REACH = 240;
const TRAFFIC_HEIGHT = 900;
/** Controls the ring wraps itself around. */
const SNAP = ".btn, .chip, .nav-link, .nav-home, .nav-dev, .palette-row, .window-action, summary";

interface Point {
	x: number;
	y: number;
}

interface Packet extends Point {
	dx: number;
	dy: number;
	/** Distance to the next crossing. */
	left: number;
	/** 0 = idle, 1 = full speed. */
	heat: number;
	boost: number;
	pace: number;
	/** Recent corners, newest first, so the tail bends with the path. */
	trail: Point[];
}

interface GuideTarget extends Point {
	element: Element;
	/** Where on the element to point, as fractions of its size. */
	at: Point;
}

interface SiteMotion {
	pulse: (x?: number, y?: number) => void;
	guideTo: (element: Element, at: Point, options: { from: Element | null; above: boolean }) => void;
	pressGuide: () => void;
	hideGuide: () => void;
}

/** The page being shown. Everything that starts an effect goes through the functions below. */
let current: SiteMotion | null = null;

/** Sends a wave of traffic through the hero. */
export const pulse: SiteMotion["pulse"] = (x, y) => current?.pulse(x, y);
export const guideTo: SiteMotion["guideTo"] = (...args) => current?.guideTo(...args);
export const pressGuide = () => current?.pressGuide();
export const hideGuide = () => current?.hideGuide();

const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Applies a theme change as a circle growing out of the theme button. */
export function revealTheme(change: () => void) {
	const button = document.querySelector("[data-theme-toggle]");
	if (!button || !document.startViewTransition || prefersReducedMotion()) {
		change();
		return;
	}
	const { left, top, width, height } = button.getBoundingClientRect();
	const x = left + width / 2;
	const y = top + height / 2;
	const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
	document
		.startViewTransition(() => flushSync(change))
		.ready.then(() =>
			document.documentElement.animate(
				{ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
				{
					duration: 650,
					easing: "cubic-bezier(.4, 0, .2, 1)",
					pseudoElement: "::view-transition-new(root)",
				},
			),
		)
		// Skipped, for example because the tab went to the background. The theme still changed.
		.catch(() => {});
}

/** Starts the effects inside `root` and returns a function that stops them. */
export function attachSiteMotion(root: HTMLElement): () => void {
	const calm = matchMedia("(prefers-reduced-motion: reduce)");
	const mouse = matchMedia("(hover: hover) and (pointer: fine)");
	const canvas = root.querySelector<HTMLCanvasElement>(".traffic");
	const context = canvas?.getContext("2d") ?? null;
	const ring = root.querySelector<HTMLElement>(".cursor-ring");
	const guide = root.querySelector<HTMLElement>("[data-guide]");
	const belt = root.querySelector(".belt-track");

	const listeners = new AbortController();
	const started = performance.now();
	let frame = 0;
	let lastFrame = 0;

	// ── Traffic ────────────────────────────────────────────────────────
	let width = 0;
	let height = 0;
	let packets: Packet[] = [];
	let waves: (Point & { radius: number })[] = [];
	/** Text the traffic stays clear of, so nothing looks struck through. */
	let quietAreas: DOMRect[] = [];
	let tint = "";
	let idle = "";
	/** Pointer position within the page. */
	const pointer = { x: -999, y: -999, inHero: false };
	let lastMove = 0;
	let energy = 0;
	let heroVisible = true;

	function readColours() {
		const style = getComputedStyle(root);
		tint = style.getPropertyValue("--accent");
		idle = style.getPropertyValue("--edge");
	}

	function spawn(anywhere: boolean): Packet {
		const columns = Math.floor(width / CELL);
		const rows = Math.floor(height / CELL);
		const crossing = (count: number) => CELL * Math.floor(Math.random() * (count + 1));
		const across = Math.random() < 0.6;
		const direction = Math.random() < 0.72 ? 1 : -1;
		const start: Point = anywhere
			? { x: crossing(columns), y: crossing(rows) }
			: across
				? { x: direction > 0 ? 0 : columns * CELL, y: CELL + crossing(rows - 1) }
				: { x: crossing(columns), y: direction > 0 ? 0 : rows * CELL };
		return {
			...start,
			dx: across ? direction : 0,
			dy: across ? 0 : direction,
			left: anywhere ? CELL * Math.random() : CELL,
			heat: 0,
			boost: 0,
			pace: 20 + Math.random() * 16,
			trail: [start],
		};
	}

	/** Moves a packet along the grid. It sometimes turns, and starts over once it has left. */
	function advance(packet: Packet, distance: number) {
		while (distance > 0) {
			const step = Math.min(distance, packet.left);
			packet.x += packet.dx * step;
			packet.y += packet.dy * step;
			packet.left -= step;
			distance -= step;
			if (packet.left > 0) return;

			packet.left = CELL;
			if (packet.x < 0 || packet.y < 0 || packet.x > width + CELL || packet.y > height) {
				Object.assign(packet, spawn(false));
				return;
			}
			if (Math.random() < 0.26) {
				packet.trail = [{ x: packet.x, y: packet.y }, ...packet.trail.slice(0, 3)];
				const turn = Math.random() < 0.65 ? 1 : -1;
				[packet.dx, packet.dy] = packet.dx ? [0, turn] : [turn, 0];
			}
		}
	}

	function measureQuietAreas() {
		const page = root.getBoundingClientRect();
		quietAreas = Array.from(root.querySelectorAll("[data-quiet]"), (element) => {
			const box = element.getBoundingClientRect();
			return new DOMRect(box.x - page.x, box.y - page.y, box.width, box.height);
		});
	}

	function resize() {
		if (!canvas || !context) return;
		measureQuietAreas();
		const newWidth = root.clientWidth;
		const newHeight = Math.min(TRAFFIC_HEIGHT, root.scrollHeight);
		if (newWidth === width && newHeight === height) return;
		width = newWidth;
		height = newHeight;
		const density = Math.min(devicePixelRatio || 1, 1.5);
		canvas.width = Math.round(width * density);
		canvas.height = Math.round(height * density);
		context.setTransform(density, 0, 0, density, 0, 0);
		const count = Math.max(14, Math.min(46, Math.round((width * height) / 24000)));
		packets = Array.from({ length: count }, () => spawn(true));
		draw();
	}

	/** Strokes the parts of the grid that fall inside a circle. */
	function strokeGrid(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
		ctx.beginPath();
		const firstColumn = Math.max(0, Math.ceil((x - radius) / CELL));
		for (let at = firstColumn * CELL; at <= Math.min(width, x + radius); at += CELL) {
			const half = Math.sqrt(Math.max(0, radius ** 2 - (at - x) ** 2));
			ctx.moveTo(at + 0.5, y - half);
			ctx.lineTo(at + 0.5, y + half);
		}
		const firstRow = Math.max(0, Math.ceil((y - radius) / CELL));
		for (let at = firstRow * CELL; at <= Math.min(height, y + radius); at += CELL) {
			const half = Math.sqrt(Math.max(0, radius ** 2 - (at - y) ** 2));
			ctx.moveTo(x - half, at + 0.5);
			ctx.lineTo(x + half, at + 0.5);
		}
		ctx.stroke();
	}

	function strokePacket(ctx: CanvasRenderingContext2D, packet: Packet) {
		let length = 9 + packet.heat * 105;
		let { x, y } = packet;
		ctx.strokeStyle = packet.heat > 0.08 ? tint : idle;
		ctx.globalAlpha = 0.5 + packet.heat * 0.5;
		ctx.lineWidth = 1.5 + packet.heat;
		ctx.beginPath();
		ctx.moveTo(x, y);
		for (const corner of packet.trail) {
			const dx = corner.x - x;
			const dy = corner.y - y;
			const segment = Math.abs(dx) + Math.abs(dy);
			if (segment < 0.01) continue;
			const share = Math.min(1, length / segment);
			x += dx * share;
			y += dy * share;
			ctx.lineTo(x, y);
			length -= segment;
			if (length <= 0) break;
		}
		ctx.stroke();
	}

	function draw() {
		if (!context) return;
		const ctx = context;
		ctx.clearRect(0, 0, width, height);
		ctx.lineWidth = 1;
		ctx.lineCap = "round";

		if (pointer.inHero && energy > 0.02) {
			const light = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, REACH);
			light.addColorStop(0, tint);
			light.addColorStop(1, "transparent");
			ctx.globalAlpha = 0.5 * energy;
			ctx.strokeStyle = light;
			strokeGrid(ctx, pointer.x, pointer.y, REACH);
		}
		for (const { x, y, radius } of waves) {
			const front = ctx.createRadialGradient(x, y, Math.max(0, radius - 110), x, y, radius);
			front.addColorStop(0, "transparent");
			front.addColorStop(0.75, tint);
			front.addColorStop(1, "transparent");
			ctx.globalAlpha = 0.75 * Math.max(0, 1 - radius / TRAFFIC_HEIGHT);
			ctx.strokeStyle = front;
			strokeGrid(ctx, x, y, radius);
		}
		for (const packet of packets) strokePacket(ctx, packet);

		// Fade everything out behind text, softening towards the edges.
		ctx.globalCompositeOperation = "destination-out";
		ctx.fillStyle = "#000";
		for (const [margin, strength] of [[26, 0.3], [18, 0.4], [10, 1]]) {
			ctx.globalAlpha = strength;
			for (const { x, y, width: w, height: h } of quietAreas) {
				ctx.fillRect(x - margin, y - margin * 0.6, w + margin * 2, h + margin * 1.2);
			}
		}
		ctx.globalCompositeOperation = "source-over";
		ctx.globalAlpha = 1;
	}

	function moveTraffic(seconds: number) {
		for (const wave of waves) wave.radius += 780 * seconds;
		waves = waves.filter((wave) => wave.radius <= TRAFFIC_HEIGHT);

		for (const packet of packets) {
			const distance = Math.hypot(packet.x - pointer.x, packet.y - pointer.y);
			const near = pointer.inHero && distance < REACH ? (1 - distance / REACH) ** 0.7 : 0;
			const hit = waves.some(
				(wave) =>
					Math.abs(Math.hypot(packet.x - wave.x, packet.y - wave.y) - wave.radius) < 60,
			);
			packet.boost = hit ? 1 : packet.boost * Math.exp(-seconds * 1.6);
			packet.heat +=
				(Math.max(near, packet.boost) - packet.heat) * (1 - Math.exp(-seconds * 7));
			const speed = (packet.pace + 430 * packet.heat) * Math.max(energy, packet.boost);
			advance(packet, speed * seconds);
		}
	}

	const sendPulse: SiteMotion["pulse"] = (x = width * 0.72, y = 420) => {
		if (!context || calm.matches) return;
		waves = [...waves.slice(-3), { x, y, radius: 8 }];
		lastMove = performance.now();
		wake();
	};

	// ── Pointer ring, buttons and cards ────────────────────────────────
	const mouseAt = { x: 0, y: 0 };
	const shape = { x: 0, y: 0, width: 34, height: 34, radius: 17 };
	let ringShown = false;
	let snapped: HTMLElement | null = null;
	let tilted: HTMLElement | null = null;
	let scrolled = false;

	const closest = (target: EventTarget | null, selector: string) =>
		target instanceof Element ? target.closest<HTMLElement>(selector) : null;

	function releaseButton() {
		snapped?.style.removeProperty("--pull-x");
		snapped?.style.removeProperty("--pull-y");
	}
	function releaseCard() {
		tilted?.style.removeProperty("--tilt-x");
		tilted?.style.removeProperty("--tilt-y");
	}

	/** Moves the ring a step closer to where it belongs. Returns whether it is still moving. */
	function moveRing(ringElement: HTMLElement, seconds: number): boolean {
		const target = { ...mouseAt, width: 34, height: 34, radius: 17 };
		if (snapped?.isConnected) {
			const box = snapped.getBoundingClientRect();
			target.x = box.x + box.width / 2;
			target.y = box.y + box.height / 2;
			target.width = box.width + 10;
			target.height = box.height + 10;
			target.radius = (parseFloat(getComputedStyle(snapped).borderTopLeftRadius) || 4) + 5;
		}
		const step = 1 - Math.exp(-seconds * (snapped ? 20 : 16));
		let distance = 0;
		for (const key of Object.keys(shape) as (keyof typeof shape)[]) {
			const gap = target[key] - shape[key];
			distance += Math.abs(gap);
			shape[key] += gap * step;
		}
		const { style, dataset } = ringElement;
		style.transform = `translate3d(${shape.x - shape.width / 2}px, ${shape.y - shape.height / 2}px, 0)`;
		style.width = `${shape.width}px`;
		style.height = `${shape.height}px`;
		style.borderRadius = `${shape.radius}px`;
		dataset.snap = String(Boolean(snapped));
		return distance > 0.4;
	}

	function onPointerMove(event: PointerEvent) {
		if (event.pointerType === "touch") return;
		const page = root.getBoundingClientRect();
		pointer.x = event.clientX - page.x;
		pointer.y = event.clientY - page.y;
		pointer.inHero = pointer.y < height;
		if (pointer.inHero) lastMove = performance.now();
		mouseAt.x = event.clientX;
		mouseAt.y = event.clientY;

		const control = closest(event.target, SNAP);
		if (control !== snapped) releaseButton();
		snapped = control;
		if (mouse.matches && !calm.matches) {
			if (ring) {
				if (!ringShown) Object.assign(shape, mouseAt);
				ringShown = true;
				ring.dataset.on = String(!closest(event.target, "input, textarea, dialog"));
				const hinted = closest(event.target, "[data-hint]");
				const overWindow = closest(event.target, ".window");
				if (hinted?.dataset.hint && !snapped && !overWindow) ring.dataset.label = hinted.dataset.hint;
				else delete ring.dataset.label;
			}
			if (snapped?.matches(".btn")) {
				const box = snapped.getBoundingClientRect();
				const pullX = (event.clientX - box.x - box.width / 2) * 0.14;
				const pullY = (event.clientY - box.y - box.height / 2) * 0.26;
				snapped.style.setProperty("--pull-x", `${pullX}px`);
				snapped.style.setProperty("--pull-y", `${pullY}px`);
			}
		}

		const card = closest(event.target, ".tilt");
		if (card !== tilted) releaseCard();
		tilted = card;
		if (card) {
			const box = card.getBoundingClientRect();
			const x = (event.clientX - box.x) / box.width;
			const y = (event.clientY - box.y) / box.height;
			const lean = box.width > 600 ? 1.4 : 6;
			card.style.setProperty("--spot-x", `${x * 100}%`);
			card.style.setProperty("--spot-y", `${y * 100}%`);
			card.style.setProperty("--tilt-x", `${(0.5 - y) * lean}deg`);
			card.style.setProperty("--tilt-y", `${(x - 0.5) * lean}deg`);
		}
		wake();
	}

	function onPointerLeave() {
		if (ring) ring.dataset.on = "false";
		releaseButton();
		releaseCard();
		snapped = null;
		tilted = null;
		pointer.inHero = false;
	}

	function onPointerDown(event: PointerEvent) {
		if (ring) {
			ring.dataset.press = "true";
			setTimeout(() => (ring.dataset.press = "false"), 160);
		}
		const page = root.getBoundingClientRect();
		const y = event.clientY - page.y;
		if (y >= height) return;
		sendPulse(event.clientX - page.x, y);
		// The hint has done its job once somebody has clicked.
		root.querySelector("[data-hint]")?.removeAttribute("data-hint");
		if (ring) delete ring.dataset.label;
	}

	/** Scrolling moves the page under a resting pointer. */
	function followScroll() {
		const page = root.getBoundingClientRect();
		pointer.y = mouseAt.y - page.y;
		pointer.inHero = pointer.y < height;
		snapped = closest(document.elementFromPoint(mouseAt.x, mouseAt.y), SNAP);
	}

	// ── Offers belt ────────────────────────────────────────────────────
	let beltSpeed = 1;
	let lastScroll = scrollY;

	// ── Tour guide ─────────────────────────────────────────────────────
	let target: GuideTarget | null = null;

	function moveGuide(guideElement: HTMLElement, { element, at, ...from }: GuideTarget, seconds: number) {
		const box = element.getBoundingClientRect();
		const viewWidth = document.documentElement.clientWidth;
		const x = Math.max(16, Math.min(viewWidth - 44, box.x + box.width * at.x));
		const y = Math.max(84, Math.min(innerHeight - 190, box.y + box.height * at.y));
		const step = calm.matches ? 1 : 1 - Math.exp(-seconds * 5.5);
		const position = { x: from.x + (x - from.x) * step, y: from.y + (y - from.y) * step };
		target = { element, at, ...position };
		guideElement.style.transform = `translate3d(${position.x}px, ${position.y}px, 0)`;

		// The label flips sides near the right edge and never leaves the screen.
		const label = guideElement.lastElementChild as HTMLElement;
		const onLeft = x + 280 > viewWidth && x > viewWidth * 0.4;
		const labelX = onLeft ? position.x + 6 - label.offsetWidth : position.x + 20;
		const labelMax = viewWidth - 12 - label.offsetWidth;
		guideElement.dataset.side = onLeft ? "left" : "right";
		label.style.translate = `${Math.max(12, Math.min(labelMax, labelX)) - labelX}px 0`;
	}

	// ── The loop ───────────────────────────────────────────────────────
	function wake() {
		if (frame || listeners.signal.aborted || document.hidden) return;
		lastFrame = performance.now();
		frame = requestAnimationFrame(tick);
	}

	function tick(now: number) {
		frame = 0;
		const seconds = Math.min(0.05, (now - lastFrame) / 1000);
		lastFrame = now;
		let busy = false;

		if (context && heroVisible && !calm.matches) {
			const lively = now - lastMove < 4000 || now - started < 6000;
			energy += (Number(lively) - energy) * (1 - Math.exp(-seconds * (lively ? 5 : 1.6)));
			if (energy > 0.01 || waves.length > 0) {
				moveTraffic(seconds);
				draw();
				busy = true;
			}
		}
		if (ring && ringShown) {
			if (scrolled) followScroll();
			busy = moveRing(ring, seconds) || busy;
		}
		if (belt && beltSpeed > 1 && !calm.matches) {
			beltSpeed = 1 + (beltSpeed - 1) * Math.exp(-seconds * 3);
			if (beltSpeed < 1.02) beltSpeed = 1;
			for (const animation of belt.getAnimations()) animation.playbackRate = beltSpeed;
			busy = true;
		}
		scrolled = false;
		if (guide && target) {
			moveGuide(guide, target, seconds);
			busy = true;
		}
		if (busy) frame = requestAnimationFrame(tick);
	}

	// ── Wiring ─────────────────────────────────────────────────────────
	const options = { passive: true, signal: listeners.signal };
	root.addEventListener("pointermove", onPointerMove, options);
	root.addEventListener("pointerleave", onPointerLeave, options);
	root.addEventListener("pointerdown", onPointerDown, options);
	document.addEventListener("visibilitychange", wake, options);
	window.addEventListener(
		"scroll",
		() => {
			scrolled = true;
			beltSpeed = Math.min(6, Math.max(beltSpeed, 1 + Math.abs(scrollY - lastScroll) / 14));
			lastScroll = scrollY;
			wake();
		},
		options,
	);
	calm.addEventListener(
		"change",
		() => {
			if (calm.matches) {
				energy = 0;
				waves = [];
				draw();
				if (ring) ring.dataset.on = "false";
			}
			wake();
		},
		options,
	);

	const themeObserver = new MutationObserver(() => {
		readColours();
		draw();
	});
	themeObserver.observe(document.documentElement, { attributeFilter: ["class"] });
	const sizeObserver = new ResizeObserver(() => {
		resize();
		wake();
	});
	sizeObserver.observe(root);
	const heroObserver = new IntersectionObserver(([entry]) => {
		heroVisible = entry.isIntersecting;
		if (heroVisible) wake();
	});
	if (canvas) heroObserver.observe(canvas);

	readColours();
	resize();
	wake();
	// Entrances move text a little, so measure it again once they have finished.
	const settled = setTimeout(measureQuietAreas, 1200);

	current = {
		pulse: sendPulse,
		guideTo(element, at, { from, above }) {
			if (!guide) return;
			if (!target) {
				const start = from?.getBoundingClientRect();
				target = { element, at, x: start?.x ?? innerWidth / 2, y: start?.y ?? innerHeight / 2 };
			}
			target = { ...target, element, at };
			guide.dataset.on = "true";
			guide.dataset.up = String(above);
			if (ring) ring.dataset.on = "false";
			wake();
		},
		pressGuide() {
			if (calm.matches) return;
			guide?.firstElementChild?.animate(
				{ transform: ["scale(1)", "scale(.72)", "scale(1)"] },
				{ duration: 320, easing: "ease-out" },
			);
		},
		hideGuide() {
			target = null;
			if (guide) guide.dataset.on = "false";
		},
	};

	return () => {
		current = null;
		listeners.abort();
		clearTimeout(settled);
		cancelAnimationFrame(frame);
		themeObserver.disconnect();
		sizeObserver.disconnect();
		heroObserver.disconnect();
	};
}
