import {
	createContext,
	type ReactNode,
	useContext,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { detectEnvironmentState, detectHand } from "./detector.js";
import type { EnvironmentState, Hand, LayoutMode } from "./types.js";

export const EnvironmentContext = createContext<EnvironmentState | null>(null);

/**
 * The attributes of the root of the document for the kit's styles (`globals.css`): the layout mode,
 * which the title of a page and the text of a field follow as the components do, and the hand, by
 * which a control takes its height.
 */
const MODE_ATTRIBUTE = "data-layout-mode";
const HAND_ATTRIBUTE = "data-hand";

/** What a provider writes on the root. */
interface RootState {
	mode: LayoutMode;
	hand: Hand;
}

function rootStateOf({ device, layoutMode }: EnvironmentState): RootState {
	return { mode: layoutMode, hand: detectHand(device.type, layoutMode) };
}

/**
 * The providers that write on the root, in the order they mounted. The root carries the state of the
 * first of them, so that a second provider beside it doesn't move it, and its leaving doesn't take
 * the state off while the first one stays.
 */
const rootWriters: { state: RootState }[] = [];

function writeRootState(): void {
	if (typeof document === "undefined") return;
	const root = document.documentElement;
	const writer = rootWriters[0];
	if (writer) {
		root.setAttribute(MODE_ATTRIBUTE, writer.state.mode);
		root.setAttribute(HAND_ATTRIBUTE, writer.state.hand);
	} else {
		root.removeAttribute(MODE_ATTRIBUTE);
		root.removeAttribute(HAND_ATTRIBUTE);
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
 * It also puts the layout mode and the hand on the root of the document, `data-layout-mode` and
 * `data-hand`, for the kit's styles, before the browser paints, so a desktop never shows the values
 * of a phone for a frame. Only a provider with no provider above it writes there: a provider inside
 * another gives its mode to its own tree alone, as a stand of a phone inside a page of a desktop
 * does, and the root stays the page's.
 */
export function EnvironmentProvider({ children, initialState }: EnvironmentProviderProps) {
	const [state, setState] = useState<EnvironmentState>(() => {
		if (initialState) return initialState;
		return detectEnvironmentState();
	});

	const isOutermost = useContext(EnvironmentContext) === null;
	const { mode, hand } = rootStateOf(state);
	// One writer for the life of the provider: registered once, so that a change keeps its place among
	// the writers, and what it writes follows the state in the effect after.
	const rootWriter = useRef<{ state: RootState }>({ state: { mode, hand } });

	useLayoutEffect(() => {
		if (!isOutermost) return;
		const writer = rootWriter.current;
		rootWriters.push(writer);
		writeRootState();
		return () => {
			rootWriters.splice(rootWriters.indexOf(writer), 1);
			writeRootState();
		};
	}, [isOutermost]);

	useLayoutEffect(() => {
		if (!isOutermost) return;
		rootWriter.current.state = { mode, hand };
		writeRootState();
	}, [isOutermost, mode, hand]);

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
