import type { ReactNode } from "react";

/**
 * What a slot of the frame draws in a state of the frame. A slot is a node, drawn as it is, or a
 * function of the state the frame gives it, for content that changes with that state.
 */
export function renderSlot<State>(
	slot: ReactNode | ((state: State) => ReactNode),
	state: State,
): ReactNode {
	return typeof slot === "function" ? slot(state) : slot;
}

/** Whether a node draws anything: the frame gives an empty slot no room and no margin. */
export function isFilled(node: ReactNode): boolean {
	return node !== null && node !== undefined && typeof node !== "boolean" && node !== "";
}
