/**
 * A value is empty when it isn't there, or is a list with nothing in it. Zero is a value.
 *
 * There is one definition for the engine and for the types of filters: a record with an empty value
 * is counted in no option, and passes no choice. A second definition would part from this one with
 * no error: the number beside an option would stop being the number of records it gives.
 *
 * It is a file of its own, since both the engine and the types of filters take it, and the engine
 * takes the registry of the types.
 */
export function isEmptyValue(value: unknown): boolean {
	if (value === null || value === undefined) return true;
	return Array.isArray(value) && value.length === 0;
}
