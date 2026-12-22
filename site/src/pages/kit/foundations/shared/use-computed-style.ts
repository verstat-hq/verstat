import { type RefObject, useLayoutEffect, useRef, useState } from "react";

/**
 * The value of a CSS property of an element as the browser computes it: read when the element is
 * drawn, and again when the window is resized or the theme changes, since a role can change with
 * either — the radius of a container with the width, a shadow with the theme, which is a class of
 * `<html>`. Empty where there are no styles, as in a test.
 */
export function useComputedStyle<T extends HTMLElement>(
	property: string,
): [RefObject<T | null>, string] {
	const ref = useRef<T>(null);
	const [value, setValue] = useState("");

	useLayoutEffect(() => {
		const element = ref.current;
		if (!element) return;

		const read = (): void => {
			setValue(getComputedStyle(element).getPropertyValue(property).trim());
		};
		read();

		const theme = new MutationObserver(read);
		theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
		window.addEventListener("resize", read);

		return () => {
			theme.disconnect();
			window.removeEventListener("resize", read);
		};
	}, [property]);

	return [ref, value];
}
