import { useCallback, useEffect, useRef, useState } from "react";
import type { FrameState, ReportMessage, SetMessage } from "../app/bridge";

const isSame = (a: FrameState | undefined, b: FrameState) =>
	a !== undefined &&
	a.theme === b.theme &&
	a.language === b.language &&
	a.brand === b.brand &&
	a.hash === b.hash &&
	a.data === b.data;

/**
 * The application in its frame. What the page changes is told to the application, and what a person
 * changes in the application is known to the page and never told back: an answer that comes late
 * would undo the next step.
 */
export function useApp(initial: FrameState) {
	const [state, setState] = useState(initial);
	const frame = useRef<HTMLIFrameElement>(null);
	/** What the application is like, as far as the page knows; none until it has said it is ready. */
	const known = useRef<FrameState | undefined>(undefined);
	/** How many times the application has started: it starts anew when it is reloaded. */
	const [starts, setStarts] = useState(0);

	useEffect(() => {
		const listen = (event: MessageEvent) => {
			const data = event.data as ReportMessage | undefined;
			if (data?.source !== "verstat-demo-app") return;
			if (event.source !== frame.current?.contentWindow) return;
			if (data.ready) {
				known.current = undefined;
				setStarts((count) => count + 1);
			}
			setState((now) => {
				const next = { ...now, ...data.state };
				if (!data.ready) known.current = next;
				return isSame(now, next) ? now : next;
			});
		};
		window.addEventListener("message", listen);
		return () => window.removeEventListener("message", listen);
	}, []);

	useEffect(() => {
		if (starts === 0 || isSame(known.current, state)) return;
		known.current = state;
		const message: SetMessage = { source: "verstat-demo-frame", state };
		frame.current?.contentWindow?.postMessage(message, "*");
	}, [state, starts]);

	const change = useCallback(
		(next: Partial<FrameState>) => setState((now) => ({ ...now, ...next })),
		[],
	);

	return { state, change, frame };
}
