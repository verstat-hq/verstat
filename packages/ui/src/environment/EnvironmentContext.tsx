import { createContext, type ReactNode, useEffect, useRef, useState } from "react";
import { detectEnvironmentState } from "./detector.js";
import type { EnvironmentState } from "./types.js";

export const EnvironmentContext = createContext<EnvironmentState | null>(null);

interface EnvironmentProviderProps {
	children: ReactNode;
	/** The initial state instead of the detected one, for SSR or a test. */
	initialState?: EnvironmentState;
}

/**
 * The global provider of the environment of an application.
 * It follows `resize` and `orientationchange`, throttled by `requestAnimationFrame`.
 */
export function EnvironmentProvider({ children, initialState }: EnvironmentProviderProps) {
	const [state, setState] = useState<EnvironmentState>(() => {
		if (initialState) return initialState;
		return detectEnvironmentState();
	});

	const rafIdRef = useRef<number | null>(null);

	useEffect(() => {
		function handleResize() {
			if (rafIdRef.current !== null) {
				cancelAnimationFrame(rafIdRef.current);
			}

			rafIdRef.current = requestAnimationFrame(() => {
				const newState = detectEnvironmentState();
				setState((prev) => {
					// No render when the key parameters haven't changed.
					if (
						prev.viewport.width === newState.viewport.width &&
						prev.viewport.height === newState.viewport.height &&
						prev.viewport.orientation === newState.viewport.orientation &&
						prev.layoutMode === newState.layoutMode
					) {
						return prev;
					}
					return newState;
				});
			});
		}

		window.addEventListener("resize", handleResize, { passive: true });
		window.addEventListener("orientationchange", handleResize, { passive: true });

		return () => {
			if (rafIdRef.current !== null) {
				cancelAnimationFrame(rafIdRef.current);
			}
			window.removeEventListener("resize", handleResize);
			window.removeEventListener("orientationchange", handleResize);
		};
	}, []);

	return <EnvironmentContext.Provider value={state}>{children}</EnvironmentContext.Provider>;
}
