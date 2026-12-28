import { createContext, useContext } from "react";
import type { ResolvedField } from "../entity-form/types.js";

/** What it takes to show the value of a field: what the field is, and the record it is of. */
export interface ValueContextValue {
	fields: Record<string, ResolvedField>;
	/** The record. `null` while it isn't read: the fields show a dash. */
	entity: Record<string, unknown> | null;
}

export const ValueContext = createContext<ValueContextValue | null>(null);

export function useValueContext(): ValueContextValue {
	const context = useContext(ValueContext);
	if (!context) {
		throw new Error("@verstat/forms: a value is shown outside <ValueProvider>.");
	}
	return context;
}
