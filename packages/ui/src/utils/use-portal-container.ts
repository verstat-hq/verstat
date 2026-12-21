import { useMemo } from "react";

/**
 * The container for the portal of a dropdown panel (a Popover, a menu, a picker).
 *
 * Why it is needed. A modal Radix Dialog blocks the scrolling of the page through
 * `react-remove-scroll`: it cancels `wheel`/`touchmove` **everywhere** except its content. A panel
 * sent by a portal into `body` ends up outside that content: its events are cancelled, and an inner
 * list stops scrolling with the wheel, though it looks scrollable (a bar, `overflow-y: auto`).
 *
 * The answer is to send the panel by the portal not into `body` but into the content of the
 * nearest modal: then the blocker takes it for its own. The content of a modal doesn't clip what
 * is inside it (the `overflow` lives on the inner scrolling block), so the panel can still go past
 * the edges of the dialog.
 *
 * Outside a modal the hook returns `undefined`, and the portal works as usual, into `body`.
 *
 * @param anchor — any node inside the subtree where the trigger of the panel lives. Keep it **in
 *   the state**, not in a `ref`: the value must cause a re-render, or the portal mounts before the
 *   node is known.
 */
export function usePortalContainer(anchor: HTMLElement | null): HTMLElement | undefined {
	return useMemo(() => anchor?.closest<HTMLElement>("[role='dialog']") ?? undefined, [anchor]);
}
