/**
 * The registry of the mounted fields: pure operations on it.
 *
 * It answers two questions. **What takes part:** the values of a form are those of the model whose
 * fields are mounted, and the body of a request, the check before it and "has anything changed" all
 * go by that. **Where it stands:** by the place, a layout tells on which tab an error waits.
 *
 * They are apart from the hook because they are rules and not state, and are held by tests.
 */

/** An entry: how many copies of the field are mounted, and in which area of the form. */
export interface FieldRegistration {
	/**
	 * A count and not a flag: one field may stand twice, and when one copy goes, the other must keep
	 * it. Otherwise the field would drop out of the request in silence.
	 */
	count: number;
	/** The area of the form: a tab, a step, an accordion. Not every layout has areas */
	location?: string;
}

export type FieldRegistry = ReadonlyMap<string, FieldRegistration>;

/**
 * A field is mounted.
 *
 * Its place is taken at the first registration and **isn't written over**: a second copy, there for a
 * while, would carry the field off to another area, and nobody would bring it back. An empty place
 * may be filled in: that is no move.
 */
export function addRegistration(
	registry: FieldRegistry,
	name: string,
	location?: string,
): FieldRegistry {
	const next = new Map(registry);
	const current = next.get(name);

	next.set(name, {
		count: (current?.count ?? 0) + 1,
		location: current?.location ?? location,
	});

	return next;
}

/** A copy of a field is unmounted. The last one takes the whole entry away, with its place. */
export function removeRegistration(registry: FieldRegistry, name: string): FieldRegistry {
	const current = registry.get(name);
	if (!current) return registry;

	const next = new Map(registry);
	if (current.count <= 1) next.delete(name);
	else next.set(name, { ...current, count: current.count - 1 });

	return next;
}

/**
 * How many errors each area of the form has.
 *
 * It goes in the order of the registrations, which is that of the layout. So the first key of the
 * result is the first area with an error: the one to open after a saving that failed.
 *
 * A field without a place is passed over: a form without areas doesn't ask about them.
 */
export function countErrorsByLocation(
	registry: FieldRegistry,
	errorFor: (name: string) => string | undefined,
): ReadonlyMap<string, number> {
	const counts = new Map<string, number>();

	for (const [name, registration] of registry) {
		if (!registration.location) continue;
		if (!errorFor(name)) continue;

		counts.set(registration.location, (counts.get(registration.location) ?? 0) + 1);
	}

	return counts;
}
