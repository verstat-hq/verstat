import { ANY_OF_EMPTY_KEY } from "./types/any-of.js";
import type { LocalFilterOption, LocalFilterOrder } from "./types/define.js";

/**
 * The options in the order that was chosen. They come in the order of their type, which for a filter
 * with a choice is by the name.
 *
 * By the number, equal ones stay as they came, by the name, and "Not specified" stays the last: it is
 * no option among the others. It is made for the one filter that is open, and not for all of them at
 * every narrowing. Nothing moves under the hand by it: a filter doesn't change its own numbers.
 */
export function orderedOptionsOf(
	options: readonly LocalFilterOption[],
	order: LocalFilterOrder | undefined,
): readonly LocalFilterOption[] {
	if (order !== "count") return options;
	const isEmpty = (option: LocalFilterOption): number => (option.key === ANY_OF_EMPTY_KEY ? 1 : 0);
	return [...options].sort((a, b) => isEmpty(a) - isEmpty(b) || b.count - a.count);
}
