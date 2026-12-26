import type { DataMode } from "./data/records";

/**
 * The talk of an application with the frame around it, by messages alone: the frame and the
 * application may have different origins, and then neither can look into the other.
 */
export interface FrameState {
	theme: "light" | "dark";
	language: string;
	/** The color of the product, a hex, or null for the neutral one of the kit. */
	brand: string | null;
	hash: string;
	/** What the records are like. */
	data: DataMode;
}

/** From the frame to an application: what to be like. */
export interface SetMessage {
	source: "verstat-demo-frame";
	state: FrameState;
}

/** From an application to the frame: what a person has changed in it. */
export interface ReportMessage {
	source: "verstat-demo-app";
	ready?: true;
	state: Partial<FrameState>;
}

export const isFramed = window.parent !== window;

export function report(message: Omit<ReportMessage, "source">): void {
	if (isFramed) window.parent.postMessage({ source: "verstat-demo-app", ...message }, "*");
}

export function onSet(apply: (state: FrameState) => void): () => void {
	const listen = (event: MessageEvent) => {
		const data = event.data as SetMessage | undefined;
		if (event.source === window.parent && data?.source === "verstat-demo-frame") apply(data.state);
	};
	window.addEventListener("message", listen);
	return () => window.removeEventListener("message", listen);
}
