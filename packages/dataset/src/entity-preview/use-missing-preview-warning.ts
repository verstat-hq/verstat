import type { CollectionName } from "@verstat/contract";
import { useEffect } from "react";

declare const process: { env: { NODE_ENV?: string } };

/**
 * Whether this is development, by the mode that the bundler puts in place of
 * `process.env.NODE_ENV`, as with React and the kit. When nobody put it there and the page has no
 * `process`, it is taken as not: a hint for the developer isn't worth an error.
 */
function isDevelopment(): boolean {
	try {
		return process.env.NODE_ENV !== "production";
	} catch {
		return false;
	}
}

/**
 * Tells the developer that a collection on the screen has no preview: its lines can't be pressed,
 * and a forgotten registration could go unnoticed. The person in the application is told nothing:
 * without a preview the list works.
 */
export function useMissingPreviewWarning(collection: CollectionName, isMissing: boolean): void {
	useEffect(() => {
		if (!isMissing || !isDevelopment()) return;
		console.warn(
			`@verstat/dataset: the collection "${collection}" has no preview, so its lines can't be pressed. ` +
				"If it should have one, add it to previews of <DatasetProvider>.",
		);
	}, [collection, isMissing]);
}
