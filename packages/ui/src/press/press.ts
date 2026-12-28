import { getPressConfig, type PressEffect } from "./config.js";
import { isOwnControl, rememberSelection } from "./controls.js";
import { isTableRow, putIntoRow } from "./row.js";

/**
 * What the pressed element is. The kinds differ in when they answer a finger, and in whether they
 * shrink with the effect `"squeeze"`:
 *
 * - `"button"`: stands by itself. Answers at once, and shrinks;
 * - `"cell"`: one of several side by side, such as a day of a calendar. Answers at once, and
 *   doesn't shrink away from its neighbors;
 * - `"item"`: one of those in what scrolls, such as a row of a table, an option of a menu or a tab.
 *   Waits a moment under a finger, so that a scroll lights nothing, and doesn't shrink;
 * - `"card"`: a clickable card. Waits as an item does, and shrinks.
 */
export type PressKind = "button" | "cell" | "item" | "card";

/** The attributes of an element that answers a press. */
export interface PressableProps {
	"data-press": PressKind;
}

const PROPS: Record<PressKind, PressableProps> = {
	button: { "data-press": "button" },
	cell: { "data-press": "cell" },
	item: { "data-press": "item" },
	card: { "data-press": "card" },
};

/**
 * The attributes by which an element answers a press as the kit does: the kit gives them to its
 * components, and a product to its own elements that are pressed. The element draws no pressed state
 * of its own, no `active:` class.
 *
 * @example
 * <button type="button" className={…} {...pressable("button")}>…</button>
 */
export function pressable(kind: PressKind): PressableProps {
	listen();
	return PROPS[kind];
}

/** How long an item or a card waits under a finger to see whether it is a scroll, ms. */
const TOUCH_WAIT = 80;

/** How far a pointer goes, px, before a press of an item or a card is something else: a scroll, a selection of text. */
const SLOP = 10;

/** How long the answer stays however short the press, and how long it then fades, ms. */
const TIMING: Record<PressEffect, { hold: number; fade: number }> = {
	wave: { hold: 320, fade: 320 },
	fill: { hold: 200, fade: 260 },
	squeeze: { hold: 200, fade: 260 },
};

/** How long the answer fades when the press turned out to be something else, ms. */
const CANCEL_FADE = 120;

const OPACITY = { soft: 0.1, medium: 0.17, strong: 0.25 } as const;

/** The radius a wave starts with, px: about that of a fingertip on the glass. */
const WAVE_START = 22;

/** One press, from the pointer or the key down to its answer fading out. */
interface Press {
	target: HTMLElement;
	/** What was pressed in it: the element under the pointer, or the one that has the focus. */
	node: EventTarget | null;
	/** By a pointer, which may turn out to scroll or to drag; a press from the keyboard can't. */
	byPointer: boolean;
	/** Where it was pressed, in the coordinates of the window. */
	x: number;
	y: number;
	/** The wait for a scroll; `undefined`: nothing waits. */
	wait: number | undefined;
	/** The answer, once it shows. */
	shown: { layer: HTMLElement; at: number; effect: PressEffect; release: () => void } | undefined;
}

/** The press that goes on now. */
let current: Press | undefined;

/**
 * The press that was given up before its answer showed. Its click may still come, as when a list
 * settled by a pixel under the finger, and then it was a press after all.
 */
let givenUp: Press | undefined;

let listening = false;

/**
 * One set of listeners for the whole document, put there by the first element that needs them. They
 * catch the events on the way down, so that a handler that stops an event doesn't take the answer
 * from the element.
 */
function listen(): void {
	if (listening || typeof document === "undefined") return;
	listening = true;
	const options = { capture: true, passive: true };
	document.addEventListener("pointerdown", onPointerDown, options);
	document.addEventListener("pointermove", onPointerMove, options);
	document.addEventListener("pointerup", onPointerUp, options);
	document.addEventListener("pointercancel", giveUp, options);
	document.addEventListener("contextmenu", giveUp, options);
	document.addEventListener("scroll", onScroll, options);
	document.addEventListener("click", onClick, options);
	document.addEventListener("keydown", onKeyDown, options);
	document.addEventListener("keyup", finish, options);
	window.addEventListener("blur", giveUp);
}

/** The element that answers a press on `node`: the innermost one, unless a control inside it was pressed. */
function targetOf(node: EventTarget | null): HTMLElement | undefined {
	if (!(node instanceof Element)) return undefined;
	const target = node.closest<HTMLElement>("[data-press]");
	if (!target || isOwnControl(node, target)) return undefined;
	const control = target instanceof HTMLLabelElement ? target.control : target;
	return control?.matches(':disabled, [aria-disabled="true"]') ? undefined : target;
}

function onPointerDown(event: PointerEvent): void {
	giveUp();
	givenUp = undefined;
	rememberSelection();
	if (event.button !== 0) return;
	const target = targetOf(event.target);
	if (!target) return;

	const press: Press = {
		target,
		node: event.target,
		byPointer: true,
		x: event.clientX,
		y: event.clientY,
		wait: undefined,
		shown: undefined,
	};
	current = press;
	if (event.pointerType === "touch" && isInScroll(target)) {
		press.wait = window.setTimeout(() => show(press), TOUCH_WAIT);
	} else {
		show(press);
	}
}

/** A press ends when the pointer leaves the element, and that of an item when it starts to drag. */
function onPointerMove(event: PointerEvent): void {
	if (!current?.byPointer) return;
	const { target, x, y } = current;
	const { left, right, top, bottom } = target.getBoundingClientRect();
	const isOutside =
		event.clientX < left - SLOP ||
		event.clientX > right + SLOP ||
		event.clientY < top - SLOP ||
		event.clientY > bottom + SLOP;
	const isDragged = isInScroll(target) && Math.hypot(event.clientX - x, event.clientY - y) > SLOP;
	if (isOutside || isDragged) giveUp();
}

function onPointerUp(): void {
	finish();
}

/** A scroll of what the element stands in; one elsewhere, such as a list still gliding, doesn't matter. */
function onScroll(event: Event): void {
	if (!current?.byPointer) return;
	if (event.target instanceof Node && event.target.contains(current.target)) giveUp();
}

function onClick(event: MouseEvent): void {
	const press = givenUp;
	givenUp = undefined;
	if (press && event.target instanceof Node && press.target.contains(event.target)) {
		show(press);
		release(press);
	}
}

/** `Enter` and `Space` press what has the focus; a checkbox and a radio, only `Space`. */
function onKeyDown(event: KeyboardEvent): void {
	if (event.repeat || (event.key !== "Enter" && event.key !== " ")) return;
	if (event.target instanceof HTMLInputElement && event.key === "Enter") return;
	const target = targetOf(event.target);
	if (!target) return;
	giveUp();
	givenUp = undefined;
	const { left, top, width, height } = target.getBoundingClientRect();
	current = {
		target,
		node: event.target,
		byPointer: false,
		x: left + width / 2,
		y: top + height / 2,
		wait: undefined,
		shown: undefined,
	};
	show(current);
}

/** The press is over: its answer shows, if it was still waiting, and goes in its time. */
function finish(): void {
	const press = current;
	current = undefined;
	if (!press) return;
	if (press.wait !== undefined) show(press);
	release(press);
}

/** The press turned out to be something else, such as a scroll: its answer goes at once. */
function giveUp(): void {
	const press = current;
	current = undefined;
	if (!press) return;
	if (press.wait === undefined) {
		release(press, true);
	} else {
		window.clearTimeout(press.wait);
		press.wait = undefined;
		givenUp = press;
	}
}

function isInScroll(target: HTMLElement): boolean {
	return target.dataset.press === "item" || target.dataset.press === "card";
}

/**
 * Shows the answer: a layer in the pressed element, under its positioned children and over the rest.
 *
 * The layer goes first, not last: the spacing of Tailwind, `space-y-*` and `divide-*`, goes by the
 * last child, and what stands above it, such as a button on a card, comes after it. React doesn't
 * know of the layer and doesn't touch it; when it replaces the content of the element, the layer
 * goes with it, and nothing else depends on it. In a row of a table the layer goes first in a cell.
 */
function show(press: Press): void {
	window.clearTimeout(press.wait);
	press.wait = undefined;
	const { target, node } = press;
	const { effect, strength } = getPressConfig();
	const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

	const layer = document.createElement("span");
	layer.setAttribute("aria-hidden", "true");
	layer.dataset.pressLayer = effect === "wave" && !calm ? "wave" : "fill";
	const ink = document.createElement("span");
	ink.style.opacity = String(OPACITY[strength]);
	layer.append(ink);
	if (isTableRow(target)) putIntoRow(layer, target, node);
	else target.prepend(layer);
	if (layer.dataset.pressLayer === "wave") spread(ink, layer, press);

	press.shown = {
		layer,
		at: performance.now(),
		effect,
		release: effect === "squeeze" && !calm ? squeeze(target) : () => {},
	};
}

/** The wave: a circle around the point of the press that grows to the farthest visible corner. */
function spread(ink: HTMLElement, layer: HTMLElement, { x, y }: Press): void {
	// Of the layer, not of the element: it lies inside the border, and may go past the edges.
	const rect = layer.getBoundingClientRect();
	// A row of a wide table goes far past the window: the wave is counted for what is seen of it.
	const left = Math.max(rect.left, 0);
	const right = Math.min(rect.right, window.innerWidth);
	const top = Math.max(rect.top, 0);
	const bottom = Math.min(rect.bottom, window.innerHeight);
	const radius = Math.hypot(Math.max(x - left, right - x), Math.max(y - top, bottom - y));

	ink.style.width = ink.style.height = `${2 * radius}px`;
	ink.style.left = `${x - rect.left - radius}px`;
	ink.style.top = `${y - rect.top - radius}px`;
	ink.animate?.(
		[{ transform: `scale(${Math.min(0.5, WAVE_START / radius)})` }, { transform: "scale(1)" }],
		{ duration: Math.min(380, 220 + radius * 0.4), easing: "cubic-bezier(0.1, 0.6, 0.3, 1)" },
	);
}

/**
 * Shrinks the element, and gives what lets it back. By 3 %, but by about 4.5 px at least, so that
 * it is seen on a small button too; a card, which is large, by 2 %.
 */
function squeeze(target: HTMLElement): () => void {
	const kind = target.dataset.press;
	if (kind !== "button" && kind !== "card") return () => {};
	const size = Math.max(target.offsetWidth, target.offsetHeight, 1);
	const scale = 1 - (kind === "card" ? 0.02 : Math.min(0.1, Math.max(0.03, 4.5 / size)));
	// An element may have a scale of its own, such as a swatch of a color under the pointer: the
	// shrink counts from it, and the keyframe left out is the element as it is.
	const own = Number.parseFloat(getComputedStyle(target).scale) || 1;
	const shrunk = { scale: own * scale };
	const pressed = target.animate?.([{ ...shrunk, offset: 1 }], {
		duration: 50,
		easing: "ease-out",
		fill: "forwards",
	});
	// Cancelling an animation rejects its promise, which a browser keeps to itself and happy-dom, in
	// the tests of a product, reports as an error.
	pressed?.finished?.catch(() => {});
	return () => {
		target.animate?.([{ ...shrunk, offset: 0 }], {
			duration: 240,
			easing: "cubic-bezier(0.2, 0.9, 0.3, 1)",
		});
		pressed?.cancel();
	};
}

/** Lets the answer go: after it has stayed its time, or at once. */
function release(press: Press, atOnce = false): void {
	const { shown } = press;
	if (!shown) return;
	const { hold, fade } = TIMING[shown.effect];
	const stay = atOnce ? 0 : Math.max(0, shown.at + hold - performance.now());
	const duration = atOnce ? CANCEL_FADE : fade;
	// Not by `window`: the answer outlives the last test of a product, whose window is gone by then.
	setTimeout(() => {
		shown.release();
		// The fading is the browser's animation; the end comes by a timer: it works where animations don't.
		shown.layer.animate?.([{ opacity: 1 }, { opacity: 0 }], {
			duration,
			easing: "ease-out",
			fill: "forwards",
		});
		setTimeout(() => shown.layer.remove(), duration);
	}, stay);
}
