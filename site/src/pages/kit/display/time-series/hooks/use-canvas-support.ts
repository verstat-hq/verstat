import { useState } from "react";

/**
 * Whether the environment has the 2D context of a canvas.
 *
 * The chart draws on a canvas, and without the context the library inside it falls after React has
 * rendered, in a deferred task, past the error boundary. Browsers always give the context; an
 * environment without graphics has none, such as happy-dom, where the smoke test opens the pages.
 */
export function useCanvasSupport(): boolean {
	const [supported] = useState(() => document.createElement("canvas").getContext("2d") !== null);
	return supported;
}
