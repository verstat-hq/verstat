import { useLayoutEffect, useState } from "react";

/** The values of variables in one theme: `--md-primary` → `#42618f`. */
export type RoleValues = Readonly<Record<string, string>>;

export type ThemeId = "light" | "dark";

export type ThemeValues = Readonly<Record<ThemeId, RoleValues>>;

export const THEMES: readonly ThemeId[] = ["light", "dark"];

const UNREAD: ThemeValues = { light: {}, dark: {} };

/** The rules of every style sheet of the page, as text. A sheet of another origin can't be read. */
function pageRules(): string {
	return Array.from(document.styleSheets)
		.flatMap((sheet) => {
			try {
				return Array.from(sheet.cssRules, (rule) => rule.cssText);
			} catch {
				return [];
			}
		})
		.join("\n");
}

function readVariables(style: CSSStyleDeclaration, variables: readonly string[]): RoleValues {
	return Object.fromEntries(
		variables.map((variable) => [variable, style.getPropertyValue(variable).trim()]),
	);
}

/**
 * The values of the variables in the light theme and in the dark one, as the browser computes them
 * from the CSS of the page.
 *
 * Not on the page itself: the light roles are set on `:root`, which is `<html>`, and while `<html>`
 * has the class `dark` every element of the page inherits the dark ones. So they are computed in a
 * frame of their own that holds the same rules — on its `<html>` as it is, then with the class
 * `dark` on it — and the frame is gone in the same task, before anything is drawn.
 */
export function computeThemeValues(variables: readonly string[]): ThemeValues {
	const frame = document.createElement("iframe");
	frame.setAttribute("aria-hidden", "true");
	frame.tabIndex = -1;
	frame.className = "fixed size-0 border-0 invisible";
	document.body.append(frame);

	try {
		const view = frame.contentWindow;
		const root = frame.contentDocument?.documentElement;
		if (!view || !root) return UNREAD;

		const style = root.ownerDocument.createElement("style");
		style.textContent = pageRules();
		(root.ownerDocument.head ?? root).append(style);
		// The color tried on the site (`use-brand.ts`) is on `<html>` itself, not in a rule.
		root.style.cssText = document.documentElement.style.cssText;

		// A computed style is live, so the light values are copied out before the class changes them.
		const light = readVariables(view.getComputedStyle(root), variables);
		root.classList.add("dark");
		const dark = readVariables(view.getComputedStyle(root), variables);

		return { light, dark };
	} catch {
		return UNREAD;
	} finally {
		frame.remove();
	}
}

/**
 * The values of the variables in both themes, read as the page opens, before it is drawn. Where
 * they can't be read, as in a test without styles, there are none, and a sample is left unpainted.
 * The CSS of the page doesn't change while it is open, and these values don't depend on its theme.
 * Only the color tried on the site changes them: with another `brand` they are read again.
 *
 * `variables` is a constant of a module: a new array each render would read them again each time.
 */
export function useThemeValues(
	variables: readonly string[],
	brand: string | null = null,
): ThemeValues {
	const [values, setValues] = useState<ThemeValues>(UNREAD);

	// biome-ignore lint/correctness/useExhaustiveDependencies: the color is read from the page, and its change is the reason to read again
	useLayoutEffect(() => {
		setValues(computeThemeValues(variables));
	}, [variables, brand]);

	return values;
}

/** The value of a variable for a style, or nothing when it wasn't read. */
export function valueIn(values: RoleValues, variable: string | undefined): string | undefined {
	return (variable && values[variable]) || undefined;
}
