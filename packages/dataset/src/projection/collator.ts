const known = new Map<string, Intl.Collator>();

/**
 * The order of texts by the rules of a language, with numbers by their value: "Group 2" before
 * "Group 10". One for the sorting, the groups and the options of a filter: otherwise the same
 * groups would stand in one order in the list and in another in the filter.
 */
export function collatorOf(language: string): Intl.Collator {
	let collator = known.get(language);
	if (!collator) {
		collator = new Intl.Collator(language, { numeric: true });
		known.set(language, collator);
	}
	return collator;
}
