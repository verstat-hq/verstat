import type { AnyModel } from "@verstat/contract";
import { useMemo } from "react";
import { resolveFields } from "../entity-form/resolve-fields.js";
import type { EntityAttributes } from "../entity-form/types.js";
import { ValueContext, type ValueContextValue } from "./value-context.js";

export interface ValueProviderProps<M extends AnyModel> {
	model: M;
	attributes: EntityAttributes<M>;
	/** The record. `null` while it isn't read: the fields show a dash. */
	entity: Record<string, unknown> | null;
	children: React.ReactNode;
}

/**
 * What the values under it are shown by: the model, the attributes and the record.
 *
 * It is the other side of `<FormProvider>`: the same fields, to read and not to change, with the same
 * labels. It is one wrapper, where a form has a hook as well: there is nothing to keep here, and the
 * fields come from the model right in it.
 */
export function ValueProvider<M extends AnyModel>({
	model,
	attributes,
	entity,
	children,
}: ValueProviderProps<M>): React.ReactElement {
	const fields = useMemo(() => resolveFields(model, attributes), [model, attributes]);
	const value = useMemo<ValueContextValue>(() => ({ fields, entity }), [fields, entity]);

	return <ValueContext.Provider value={value}>{children}</ValueContext.Provider>;
}
