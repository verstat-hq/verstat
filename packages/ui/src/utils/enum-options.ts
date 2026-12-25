import type { LucideIcon } from "lucide-react";
import type { Tone } from "../types/tone.js";

/**
 * The shape of a dictionary of the values of an enum: the contract between the primitives and
 * their callers.
 *
 * Only **the type and the builder** are here: they know no domain and are the same for any
 * product. The dictionaries themselves live in the application, next to their entity: the
 * language and the labels begin in the application.
 */

/**
 * A layer over the raw value of an enum: everything the UI needs to show it.
 *
 * `title` comes here **already translated**: the consumer doesn't call `t` and doesn't know the
 * keys. Otherwise every list, preview and badge would repeat the same gluing of a key, and sooner
 * or later one of them would glue it differently.
 */
// A type rather than an interface, on purpose: `Select` takes `Record<string, unknown>`, and an
// interface has no implicit index signature — the options simply wouldn't fit into the primitive.
export type EnumOption<V extends string> = {
	/** The value of the enum, which is also the identifier of the option */
	value: V;

	/** The ready label in the user's language */
	title: string;

	/** The icon for a row of a list, a badge, a card */
	icon?: LucideIcon;

	/** What the value means, if it is a status: `<Badge label={title} icon={icon} tone={tone} />` */
	tone?: Tone;

	/** A class of a color from the tokens of the theme (`text-primary`, `text-chart-1`, …), not a hex: for a value that isn't a status */
	color?: string;

	/** A clarification under the label, if the value needs an explanation */
	caption?: string;
};

/**
 * A ready dictionary of the values of an enum: a list to go through and a map to reach a value.
 * The names are nouns: this is a store, not an action.
 */
export interface EnumOptions<V extends string> {
	/** The order of the declaration, which is also the order of display */
	options: EnumOption<V>[];
	/** Access in O(1): a row of a list needs one item, not a search */
	optionsByValue: Map<V, EnumOption<V>>;
}

/**
 * Builds a dictionary from the list declared. The order is kept.
 *
 * The build runs once per calling component. For an enum of three values that is nothing; if an
 * enum of dozens of values appears, read from many places of one screen, cache the build by the
 * language at the level of the module, and leave the hook `useMemo` on the current language. The
 * shape of the dictionary doesn't change then.
 */
export function buildEnumOptions<V extends string>(options: EnumOption<V>[]): EnumOptions<V> {
	return {
		options,
		optionsByValue: new Map(options.map((option) => [option.value, option])),
	};
}
