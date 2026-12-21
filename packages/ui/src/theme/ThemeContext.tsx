import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import { brandStorageKey } from "../brand/brand.js";

export type Theme = "light" | "dark";

export interface ThemeContextValue {
	theme: Theme;
	isDark: boolean;
	setTheme: (theme: Theme) => void;
	toggleTheme: () => void;
}

/**
 * The key of the theme. A function, not a constant: `configureBrand` is called from the composition
 * root of the application, after this module loads.
 */
export const themeStorageKey = () => brandStorageKey("theme");

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getInitialTheme(): Theme {
	if (typeof window === "undefined") return "light";
	const stored = localStorage.getItem(themeStorageKey()) as Theme | null;
	const resolved: Theme =
		stored === "light" || stored === "dark"
			? stored
			: window.matchMedia?.("(prefers-color-scheme: dark)").matches
				? "dark"
				: "light";

	// The class .dark goes on <html> at once, synchronously, when the theme is first read.
	if (resolved === "dark") {
		document.documentElement.classList.add("dark");
	} else {
		document.documentElement.classList.remove("dark");
	}

	return resolved;
}

export interface ThemeProviderProps {
	children: ReactNode;
	defaultTheme?: Theme;
}

export function ThemeProvider({ children, defaultTheme }: ThemeProviderProps) {
	const [theme, setThemeState] = useState<Theme>(() => defaultTheme ?? getInitialTheme());

	useEffect(() => {
		const root = document.documentElement;
		if (theme === "dark") {
			root.classList.add("dark");
		} else {
			root.classList.remove("dark");
		}
		localStorage.setItem(themeStorageKey(), theme);
	}, [theme]);

	// Follows the changes of the theme made in other tabs (the storage event).
	useEffect(() => {
		function handleStorageChange(e: StorageEvent) {
			if (e.key === themeStorageKey() && (e.newValue === "light" || e.newValue === "dark")) {
				setThemeState(e.newValue);
			}
		}
		window.addEventListener("storage", handleStorageChange);
		return () => window.removeEventListener("storage", handleStorageChange);
	}, []);

	function setTheme(newTheme: Theme) {
		setThemeState(newTheme);
	}

	function toggleTheme() {
		setThemeState((prev) => (prev === "dark" ? "light" : "dark"));
	}

	return (
		<ThemeContext.Provider
			value={{
				theme,
				isDark: theme === "dark",
				setTheme,
				toggleTheme,
			}}
		>
			{children}
		</ThemeContext.Provider>
	);
}

export function useTheme(): ThemeContextValue {
	const context = useContext(ThemeContext);
	if (!context) {
		// The fallback outside a ThemeProvider.
		if (typeof document !== "undefined") {
			const isDark = document.documentElement.classList.contains("dark");
			return {
				theme: isDark ? "dark" : "light",
				isDark,
				setTheme: (t) => {
					if (t === "dark") document.documentElement.classList.add("dark");
					else document.documentElement.classList.remove("dark");
					localStorage.setItem(themeStorageKey(), t);
				},
				toggleTheme: () => {
					const isCurrentlyDark = document.documentElement.classList.contains("dark");
					const next = isCurrentlyDark ? "light" : "dark";
					if (next === "dark") document.documentElement.classList.add("dark");
					else document.documentElement.classList.remove("dark");
					localStorage.setItem(themeStorageKey(), next);
				},
			};
		}
		return {
			theme: "light",
			isDark: false,
			setTheme: () => {},
			toggleTheme: () => {},
		};
	}
	return context;
}
