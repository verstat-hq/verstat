import { useCallback, useEffect, useRef, useState } from "react";
import type { FrameState, ReportMessage, SetMessage } from "../app/bridge";

export type Kit = "old" | "new";

export const KITS: readonly Kit[] = ["old", "new"];

const isSame = (a: FrameState | undefined, b: FrameState) =>
	a !== undefined &&
	a.theme === b.theme &&
	a.language === b.language &&
	a.brand === b.brand &&
	a.hash === b.hash;

/**
 * The two applications in their frames, kept alike. What a person changes in one is told to the
 * other, and never back: an answer that comes late would undo the next step.
 */
export function useApps(initial: FrameState) {
	const [state, setState] = useState(initial);
	const windows = useRef<Partial<Record<Kit, HTMLIFrameElement>>>({});
	/** What each application is like, as far as the frame knows; none until it has said it is ready. */
	const known = useRef<Partial<Record<Kit, FrameState>>>({});
	const [ready, setReady] = useState<readonly Kit[]>([]);

	useEffect(() => {
		const listen = (event: MessageEvent) => {
			const data = event.data as ReportMessage | undefined;
			if (data?.source !== "verstat-demo-app") return;
			const kit = KITS.find((name) => windows.current[name]?.contentWindow === event.source);
			if (!kit) return;
			if (data.ready) {
				delete known.current[kit];
				setReady((list) => [...list.filter((name) => name !== kit), kit]);
			}
			setState((now) => {
				const next = { ...now, ...data.state };
				if (!data.ready) known.current[kit] = next;
				return isSame(now, next) ? now : next;
			});
		};
		window.addEventListener("message", listen);
		return () => window.removeEventListener("message", listen);
	}, []);

	useEffect(() => {
		for (const kit of ready) {
			if (isSame(known.current[kit], state)) continue;
			known.current[kit] = state;
			const message: SetMessage = { source: "verstat-demo-frame", state };
			windows.current[kit]?.contentWindow?.postMessage(message, "*");
		}
	}, [state, ready]);

	const change = useCallback(
		(next: Partial<FrameState>) => setState((now) => ({ ...now, ...next })),
		[],
	);
	const refOf = (kit: Kit) => (element: HTMLIFrameElement | null) => {
		if (element) windows.current[kit] = element;
	};

	return { state, change, refOf };
}
