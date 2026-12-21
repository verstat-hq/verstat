/**
 * The number of an option: from the field named by the `itemCount` prop of a
 * component of choice.
 *
 * One function for all the components of choice: they decide "does the option
 * have a number" in the same way. When the field is not named, there is no number,
 * even if the record holds `count`: a number is shown only where it was asked for.
 * When the field holds no number, there is none either.
 */
export function itemCountOf<T extends Record<string, unknown>>(
	item: T,
	itemCount: (keyof T & string) | undefined,
): number | undefined {
	if (!itemCount) return undefined;

	const raw = item[itemCount];
	return typeof raw === "number" && Number.isFinite(raw) ? raw : undefined;
}
