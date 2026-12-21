import { useEffect, useState } from "react";

/**
 * Whether the device is a phone, by the width of the viewport.
 * It listens to the changes through `matchMedia`, and so follows the rotation of the screen and
 * the resizing of the window.
 *
 * @param breakpoint — the greatest width in px (768 by default)
 * @returns `true` if the viewport is ≤ breakpoint
 */
export function useIsMobile(breakpoint = 768): boolean {
	const [isMobile, setIsMobile] = useState(() => {
		// Safe for SSR: there may be no window
		if (typeof window === "undefined") return false;
		return window.matchMedia(`(max-width: ${breakpoint}px)`).matches;
	});

	useEffect(() => {
		const mql = window.matchMedia(`(max-width: ${breakpoint}px)`);

		function handleChange(event: MediaQueryListEvent): void {
			setIsMobile(event.matches);
		}

		// Syncs on mounting (the breakpoint may have changed)
		setIsMobile(mql.matches);

		mql.addEventListener("change", handleChange);
		return () => mql.removeEventListener("change", handleChange);
	}, [breakpoint]);

	return isMobile;
}
