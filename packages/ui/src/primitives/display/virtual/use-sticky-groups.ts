import { type RefObject, useEffect, useRef, useState } from "react";
import type { ScrollArea } from "./scroll-area.js";
import { type StickyLayout, stickyStack } from "./sticky-groups.js";
import type { RowGroup } from "./types.js";

export interface StickyGroupsOptions extends StickyLayout {
	scrollRef: RefObject<ScrollArea | null>;
	groups: readonly RowGroup[] | undefined;
	/** How much of the visible area is covered at the top by the header and by what lies on top, px. */
	coverTop: number;
	/** Changes when the positions of the items changed: the heights, what is collapsed. */
	layoutVersion: unknown;
}

const EMPTY: number[] = [];

/**
 * Which groups stick under the header now: a stack, one per level, by `stickyStack`.
 *
 * It is counted on every scroll event — by a binary search over the positions — and
 * the state changes only when the stack changed: at the border of groups, not on
 * every frame. How the header of the next group pushes a stuck one out is the
 * browser's: a stuck one stands in the section of its group (`stickySections`).
 *
 * Every number of the stack is a group of the current `groups`, so a component
 * takes `groups[number]` without a check.
 */
export function useStickyGroups({
	scrollRef,
	sequence,
	groups,
	parents,
	indexAt,
	startOf,
	coverTop,
	groupHeight,
	layoutVersion,
}: StickyGroupsOptions): number[] {
	const [stack, setStack] = useState<number[]>(EMPTY);
	const layout: StickyLayout = { sequence, parents, indexAt, startOf, groupHeight };
	const latest = useRef({ layout, groups, coverTop });
	latest.current = { layout, groups, coverTop };

	// Counted anew without a scroll too, when the positions changed, through `layoutVersion`, and when
	// something on top came or went, through `coverTop`: a bar hides after the scroll that hid it.
	// biome-ignore lint/correctness/useExhaustiveDependencies: a recount is needed at these changes
	useEffect(() => {
		const element = scrollRef.current;
		if (!element) return;

		const update = (): void => {
			const { layout, groups, coverTop } = latest.current;
			if (!groups || groups.length === 0) {
				setStack(EMPTY);
				return;
			}
			const next = stickyStack(layout, element.scrollTop + coverTop);
			setStack((previous) => (sameStack(previous, next) ? previous : next));
		};

		update();
		element.addEventListener("scroll", update, { passive: true });
		element.addEventListener("shift", update);
		return () => {
			element.removeEventListener("scroll", update);
			element.removeEventListener("shift", update);
		};
	}, [scrollRef, sequence, groups, layoutVersion, coverTop]);

	if (!groups || groups.length === 0) return EMPTY;
	// The stack is counted after a render, in the effect, so in the render where the groups
	// shrank it can still hold numbers past their end. Such a stack is not given out: there is
	// none until the effect counts it anew, right after this render.
	return stack.every((group) => group < groups.length) ? stack : EMPTY;
}

function sameStack(a: readonly number[], b: readonly number[]): boolean {
	return a.length === b.length && a.every((value, i) => value === b[i]);
}
