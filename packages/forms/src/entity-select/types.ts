import type { SelectBaseProps } from "@verstat/ui";

/**
 * The props that a select of an entity has of its own, over those of the kit. They are described
 * here once: a select doesn't declare them again, or one prop would sooner or later have two names.
 */
export interface EntitySelectOwnProps<Q = never> {
	/**
	 * The parameters of the list. The screen gathers them, and the select doesn't make them up. The
	 * reference has to be stable (`useMemo`): the list is read again when it changes.
	 */
	query?: Q;

	/**
	 * Show the button that creates a record, next to the field. Its form is loaded at a press; after a
	 * saving the select reads its list again, and calls `onChange` itself. A panel of filters doesn't
	 * need it: nobody creates a record to filter a list by it.
	 */
	creatable?: boolean;
}

/**
 * All the props of a select of an entity: how it looks and behaves comes from the kit, and the data
 * it takes care of itself.
 */
export type EntitySelectProps<Q = never> = SelectBaseProps & EntitySelectOwnProps<Q>;
