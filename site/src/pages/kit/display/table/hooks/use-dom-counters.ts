import { useEffect, useState } from "react";

export interface DomCounters {
	rows: number;
	cells: number;
}

/**
 * How many rows and cells are in the markup right now, twice a second.
 *
 * The numbers show that the virtualization works: the markup holds a window, not the whole set.
 */
export function useDomCounters(ref: React.RefObject<HTMLElement | null>): DomCounters {
	const [counters, setCounters] = useState<DomCounters>({ rows: 0, cells: 0 });
	useEffect(() => {
		const timer = setInterval(() => {
			const element = ref.current;
			if (!element) return;
			const rows = element.querySelectorAll("[data-vt-index]").length;
			const cells = element.querySelectorAll("[role=gridcell]").length;
			// The same object for the same numbers: otherwise the stand would render twice a second
			// at rest too, and spoil its own measurements.
			setCounters((prev) => (prev.rows === rows && prev.cells === cells ? prev : { rows, cells }));
		}, 500);
		return () => clearInterval(timer);
	}, [ref]);
	return counters;
}
