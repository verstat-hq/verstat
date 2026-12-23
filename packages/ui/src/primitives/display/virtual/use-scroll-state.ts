import { type RefObject, useEffect, useRef } from "react";
import type { ScrollArea } from "./scroll-area.js";
import type { ScrollState } from "./types.js";

/** How far to travel one way for the direction to change, px. */
const DIRECTION_THRESHOLD = 8;

/**
 * Report the direction of scrolling, and whether it stands at the start.
 *
 * The event goes out only when the state changes, not on every frame: otherwise
 * the consumer would rerender while scrolling. The direction changes after a
 * threshold, so that showing and hiding what lies on top doesn't twitch with the
 * trembling of a finger. The bounce of iOS past the edge doesn't count as a
 * direction: a position outside the range of the scroll is cut off.
 */
export function useScrollState(
	scrollRef: RefObject<ScrollArea | null>,
	onChange: ((state: ScrollState) => void) | undefined,
): void {
	const onChangeRef = useRef(onChange);
	onChangeRef.current = onChange;

	useEffect(() => {
		const element = scrollRef.current;
		if (!element) return;

		let last = clamp(element);
		let travel = 0;
		let state: ScrollState = { direction: "down", atStart: last <= 0 };

		const report = (direction: ScrollState["direction"]): void => {
			const atStart = last <= 0;
			if (direction !== state.direction || atStart !== state.atStart) {
				state = { direction, atStart };
				onChangeRef.current?.(state);
			}
		};

		const handle = (): void => {
			const offset = clamp(element);
			const delta = offset - last;
			last = offset;
			if (delta === 0) return;

			// The way traveled in one direction adds up; turning back resets it.
			travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;
			let direction = state.direction;
			if (travel >= DIRECTION_THRESHOLD) direction = "down";
			else if (travel <= -DIRECTION_THRESHOLD) direction = "up";
			report(direction);
		};
		// Nobody scrolled: the way traveled counts on from the new place.
		const shifted = (): void => {
			last = clamp(element);
			report(state.direction);
		};

		element.addEventListener("scroll", handle, { passive: true });
		element.addEventListener("shift", shifted);
		return () => {
			element.removeEventListener("scroll", handle);
			element.removeEventListener("shift", shifted);
		};
	}, [scrollRef]);
}

/** The scroll position within its range: the bounce of iOS gives values past the edges. */
function clamp(element: ScrollArea): number {
	const max = element.scrollHeight - element.clientHeight;
	return Math.min(Math.max(element.scrollTop, 0), Math.max(max, 0));
}
