import { type RefObject, useEffect, useRef } from "react";

/** After the pointer has left a toast whose time was over, it isn't gone at once, ms. */
const AFTER_HOLD = 1_000;

interface ToastLife {
	/** How long the toast stays, ms; `Infinity`: until it is closed. */
	life: number;
	/** Another one: the time starts anew. */
	version: number;
	/** The time stands: the toast is being looked at, or can't be seen. */
	stands: boolean;
	onEnd: () => void;
	/** The line that shows the time, where there is one. */
	lineRef: RefObject<HTMLElement | null>;
}

/**
 * The time of a toast, with the line that shows it: the two run and stand together, and the line comes
 * to its end as the toast closes.
 *
 * The line is moved by an animation of the browser, not by renders. It says something, so it stays
 * where less motion is asked for: it moves nothing but itself.
 */
export function useToastLife({ life, version, stands, onEnd, lineRef }: ToastLife): void {
	/** The share of its time that the toast still has. */
	const left = useRef(1);
	const shown = useRef<Animation | undefined>(undefined);
	const onEndRef = useRef(onEnd);
	onEndRef.current = onEnd;

	// biome-ignore lint/correctness/useExhaustiveDependencies: a new version is what the time starts anew by
	useEffect(() => {
		left.current = 1;
	}, [life, version]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: a new version is what the time starts anew by
	useEffect(() => {
		if (stands || !Number.isFinite(life)) return;
		const from = left.current;
		const duration = from === 1 ? life : Math.max(AFTER_HOLD, from * life);
		const start = performance.now();
		const timer = setTimeout(() => onEndRef.current(), duration);

		const before = shown.current;
		shown.current = lineRef.current?.animate?.(
			{ transform: [`scaleX(${from})`, "scaleX(0)"] },
			{ duration, fill: "forwards" },
		);
		before?.cancel();

		return () => {
			clearTimeout(timer);
			shown.current?.pause();
			left.current = from * Math.max(0, 1 - (performance.now() - start) / duration);
		};
	}, [life, version, stands, lineRef]);
}
