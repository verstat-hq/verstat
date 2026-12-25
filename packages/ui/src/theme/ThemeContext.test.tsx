// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider, themeStorageKey, useTheme } from "./ThemeContext.js";

const stored = () => localStorage.getItem(themeStorageKey());
const isDark = () => document.documentElement.classList.contains("dark");

function Toggle() {
	const { theme, toggleTheme } = useTheme();
	return (
		<button type="button" onClick={toggleTheme}>
			{theme}
		</button>
	);
}

/** Says what theme the system has. */
function setSystem(theme: "light" | "dark"): void {
	vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes(theme) }));
}

beforeEach(() => {
	localStorage.clear();
	setSystem("light");
});
afterEach(() => {
	cleanup();
	document.documentElement.classList.remove("dark");
	vi.unstubAllGlobals();
});

describe("the theme an application opens with", () => {
	it("is the one the person has chosen, whatever the default of the product", () => {
		localStorage.setItem(themeStorageKey(), "dark");
		render(
			<ThemeProvider defaultTheme="light">
				<Toggle />
			</ThemeProvider>,
		);

		expect(screen.getByRole("button").textContent).toBe("dark");
		expect(isDark()).toBe(true);
	});

	it("is the default of the product while nothing is chosen, and the system's without a default", () => {
		setSystem("dark");
		const { unmount } = render(
			<ThemeProvider defaultTheme="light">
				<Toggle />
			</ThemeProvider>,
		);
		expect(isDark()).toBe(false);
		unmount();

		render(
			<ThemeProvider>
				<Toggle />
			</ThemeProvider>,
		);
		expect(isDark()).toBe(true);
	});

	it("is kept only once it is chosen, so that until then it follows the default and the system", () => {
		render(
			<ThemeProvider defaultTheme="dark">
				<Toggle />
			</ThemeProvider>,
		);
		expect(stored()).toBeNull();

		fireEvent.click(screen.getByRole("button"));
		expect(stored()).toBe("light");
		expect(isDark()).toBe(false);
	});

	it("follows a choice made in another tab", () => {
		render(
			<ThemeProvider>
				<Toggle />
			</ThemeProvider>,
		);
		act(() => {
			window.dispatchEvent(
				new StorageEvent("storage", { key: themeStorageKey(), newValue: "dark" }),
			);
		});
		expect(isDark()).toBe(true);
	});
});
