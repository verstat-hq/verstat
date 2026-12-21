import { createContext, useContext } from "react";

/**
 * The link between the content of a preview and its surroundings — what the shell keeps a
 * context for at all.
 *
 * A form opened **from inside** a preview calls `changed()` and doesn't know who opened it.
 * Without the context, the callback would travel through every level of the layout by hand
 * — the same reason forms are mounted by a list, not by a page.
 */
export interface PreviewContextValue {
	/**
	 * Something has changed inside.
	 *
	 * One method, not a pair of `refresh` + `notify`: a preview re-reads itself **and** tells
	 * the level above, and the two always go together. Splitting them would make sense only
	 * if someone could tell "mine has changed" from "something below has changed" — and that
	 * distinction is exactly what is given up: the fact goes up, not the details.
	 */
	changed: () => void;

	/** Close the preview. Needed by whatever leads out of it (a deletion, a transition). */
	close: () => void;
}

export const PreviewContext = createContext<PreviewContextValue | null>(null);

export function usePreviewContext(): PreviewContextValue {
	const context = useContext(PreviewContext);
	if (!context) {
		throw new Error("A component of a preview is used outside <PreviewShell>.");
	}
	return context;
}
