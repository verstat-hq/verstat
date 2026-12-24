import { useEffect, useRef } from "react";

/**
 * Calls `onExited` when the exit animation of a window has ended, however the window was closed: by
 * a person, or by `open={false}` from the code.
 *
 * On a timer, not on `animationend`: Radix manages to unmount the portal before the event.
 *
 * @param duration — how long the animation takes, ms.
 */
export function useExited(open: boolean, onExited: (() => void) | undefined, duration: number) {
	const onExitedRef = useRef(onExited);
	onExitedRef.current = onExited;
	const prevOpenRef = useRef(open);

	useEffect(() => {
		const wasOpen = prevOpenRef.current;
		prevOpenRef.current = open;
		if (!wasOpen || open) return;
		// A little more than the animation, so that its last frame is seen.
		const timer = setTimeout(() => onExitedRef.current?.(), duration + 20);
		return () => clearTimeout(timer);
	}, [open, duration]);
}
