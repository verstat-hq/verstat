import { useEffect, useState } from "react";

/**
 * Whether the device has a fine pointer (a mouse or a trackpad).
 * It decides whether BottomSheet shows its cross: a device with pointer: fine (a desktop) needs
 * the cross, and a touch device closes the sheet with a swipe.
 *
 * @returns `true` if the device supports pointer: fine
 */
export function useHasPointerFine(): boolean {
	const [hasPointerFine, setHasPointerFine] = useState(() => {
		if (typeof window === "undefined") return true;
		return window.matchMedia("(pointer: fine)").matches;
	});

	useEffect(() => {
		const mql = window.matchMedia("(pointer: fine)");

		function handleChange(event: MediaQueryListEvent): void {
			setHasPointerFine(event.matches);
		}

		setHasPointerFine(mql.matches);

		mql.addEventListener("change", handleChange);
		return () => mql.removeEventListener("change", handleChange);
	}, []);

	return hasPointerFine;
}
