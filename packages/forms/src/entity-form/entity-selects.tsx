import type { CollectionName } from "@verstat/contract";
import { type ComponentType, createContext, useContext, useMemo } from "react";
import type { EntitySelectProps } from "../entity-select/index.js";

/**
 * The map from a collection to the select of its records, which the application puts together.
 *
 * `query` is taken out of the props on purpose: the parameters of a list are gathered by the screen
 * that places a select itself, and a form knows none. So a select with any `query` goes in as it is,
 * without a cast.
 */
export type EntitySelectRegistry = Partial<
	Record<CollectionName, ComponentType<Omit<EntitySelectProps, "query">>>
>;

interface FormsContextValue {
	selects: EntitySelectRegistry;
}

const FormsContext = createContext<FormsContextValue>({ selects: {} });

export interface FormsProviderProps {
	/** What a link is drawn with: a select for every collection that a field links to. */
	selects: EntitySelectRegistry;
	children: React.ReactNode;
}

/**
 * What an application tells its forms once, next to its other providers, above all the screens.
 *
 * **It is a map and not an import,** for two reasons. The package knows no entity, and would depend
 * on a product if it imported a select. And an attribute **names** its source and doesn't import a
 * component, since the form of creation inside a select reads the attributes of its own entity. The
 * map breaks that circle: a name becomes a component in one place.
 *
 * It is partial on purpose: a select is needed only by a collection that a field links to.
 */
export function FormsProvider({ selects, children }: FormsProviderProps): React.ReactElement {
	const value = useMemo(() => ({ selects }), [selects]);
	return <FormsContext.Provider value={value}>{children}</FormsContext.Provider>;
}

/**
 * The select of a collection. Its absence is an error of the declaration, and not an empty place:
 * there is nothing to draw the link with, and a field of text in its place would show a raw uuid.
 */
export function useEntitySelect(
	collection: CollectionName,
): ComponentType<Omit<EntitySelectProps, "query">> {
	const select = useContext(FormsContext).selects[collection];
	if (!select) {
		throw new Error(
			`@verstat/forms: there is no select for the collection "${collection}". ` +
				"Add it to selects of <FormsProvider> at the root of the application.",
		);
	}
	return select;
}
