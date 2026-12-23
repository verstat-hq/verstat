import { type RefObject, useEffect, useRef, useState } from "react";
import type { ScrollArea } from "./scroll-area.js";
import type { Sequence } from "./sequence.js";
import { stickyChain } from "./sticky-groups.js";
import type { RowGroup } from "./types.js";

export interface StickyGroupsOptions {
	scrollRef: RefObject<ScrollArea | null>;
	sequence: Sequence;
	groups: readonly RowGroup[] | undefined;
	parents: Int32Array;
	/** Which item is at this offset from the start of the scroll area. */
	indexAt: (offset: number) => number;
	/** How much of the visible area is covered at the top by the header and by what lies on top, px. */
	coverTop: number;
	/** The height of the header of a group, px. */
	groupHeight: number;
	/** Changes when the positions of the items changed: the heights, what is collapsed. */
	layoutVersion: unknown;
}

const EMPTY: number[] = [];

/**
 * Which groups stick under the header now: a stack, one per level.
 *
 * The stack is the groups of the item that stands first under it. It is counted
 * on every scroll event — by a binary search over the positions — and the state
 * changes only when the stack changed: at the border of groups, not on every
 * frame.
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
	coverTop,
	groupHeight,
	layoutVersion,
}: StickyGroupsOptions): number[] {
	const [chain, setChain] = useState<number[]>(EMPTY);
	const latest = useRef({ sequence, groups, parents, indexAt, coverTop, groupHeight });
	latest.current = { sequence, groups, parents, indexAt, coverTop, groupHeight };

	// Counted anew without a scroll too, when the positions changed, through `layoutVersion`, and when
	// something on top came or went, through `coverTop`: a bar hides after the scroll that hid it.
	// biome-ignore lint/correctness/useExhaustiveDependencies: a recount is needed at these changes
	useEffect(() => {
		const element = scrollRef.current;
		if (!element) return;

		const update = (): void => {
			const { sequence, groups, parents, indexAt, coverTop, groupHeight } = latest.current;
			if (!groups || groups.length === 0) {
				setChain(EMPTY);
				return;
			}
			// The line under the stack depends on its height: count with the old one,
			// and if the stack came out different, count again with the new one.
			const at = (depth: number): number[] =>
				stickyChain(sequence, indexAt(element.scrollTop + coverTop + depth * groupHeight), parents);
			setChain((previous) => {
				let next = at(previous.length);
				if (next.length !== previous.length) next = at(next.length);
				return sameChain(previous, next) ? previous : next;
			});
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
	return chain.every((group) => group < groups.length) ? chain : EMPTY;
}

function sameChain(a: readonly number[], b: readonly number[]): boolean {
	return a.length === b.length && a.every((value, i) => value === b[i]);
}
