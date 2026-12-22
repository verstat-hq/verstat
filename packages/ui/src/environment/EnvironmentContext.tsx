import {
	createContext,
	type ReactNode,
	useContext,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { detectEnvironmentState } from "./detector.js";
import type { EnvironmentState, LayoutMode } from "./types.js";

export const EnvironmentContext = createContext<EnvironmentState | null>(null);

/**
 * The attribute of the root of the document that carries the layout mode for the kit's styles:
 * the radius of a container and the size of the text of a field follow the same mode as its
 * components (`globals.css`).
 */
const ROOT_ATTRIBUTE = "data-layout-mode";

/**
 * The providers that write the mode on the root, in the order they mounted. The root carries the
 * mode of the first of them, so that a second provider beside it doesn't move the mode, and its
 * leaving doesn't take the mode off while the first one stays.
 */
const rootWriters: { mode: LayoutMode }[] = [];

function writeRootMode(): void {
	if (typeof document === "undefined") return;
	const writer = rootWriters[0];
	if (writer) {
		document.documentElement.setAttribute(ROOT_ATTRIBUTE, writer.mode);
	} else {
		document.documentElement.removeAttribute(ROOT_ATTRIBUTE);
	}
}

interface EnvironmentProviderProps {
	children: ReactNode;
	/** The initial state instead of the detected one, for SSR or a test. */
	initialState?: EnvironmentState;
}

/**
 * The global provider of the environment of an application.
 * It follows `resize` and `orientationchange`, throttled by `requestAnimationFrame`.
 *
 * It also puts the layout mode on the root of the document, `data-layout-mode`, for the kit's
 * styles, before the browser paints, so a desktop never shows the values of a phone for a frame.
 * Only a provider with no provider above it writes there: a provider inside another gives its
 * mode to its own tree alone, as a stand of a phone inside a page of a desktop does, and the root
 * stays the page's.
 */
export function EnvironmentProvider({ children, initialState }: EnvironmentProviderProps) {
	const [state, setState] = useState<EnvironmentState>(() => {
		if (initialState) return initialState;
		return detectEnvironmentState();
	});

	const isOutermost = useContext(EnvironmentContext) === null;
	// One writer for the life of the provider: registered once, so that a change of the mode keeps
	// its place among the writers, and its mode follows the state in the effect after.
	const rootWriter = useRef<{ mode: LayoutMode }>({ mode: state.layoutMode });

	useLayoutEffect(() => {
		if (!isOutermost) return;
		const writer = rootWriter.current;
		rootWriters.push(writer);
		writeRootMode();
		return () => {
			rootWriters.splice(rootWriters.indexOf(writer), 1);
			writeRootMode();
		};
	}, [isOutermost]);

	useLayoutEffect(() => {
		if (!isOutermost) return;
		rootWriter.current.mode = state.layoutMode;
		writeRootMode();
	}, [isOutermost, state.layoutMode]);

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
