import { BOOLEAN_NO, BOOLEAN_YES } from "./types/boolean.js";
import { LocalFilterType } from "./types/define.js";
import type { LocalFilterValue } from "./types/registry.js";

/*
 * Turns the value of a filter into what the components of choice take, and back, by the type of the
 * filter.
 *
 * The components of the kit choose by the keys of the options: a select, a group of checkboxes and
 * segments speak one language, so there is one translation for all.
 *
 * It stands apart from the components: the rule of what counts as a filter taken off has to be
 * tested, and a select draws its options as a virtual list, which has none in a test without sizes.
 */

/** "Any of": which options are chosen, by their keys. */
export function selectedKeysOf(value: LocalFilterValue | undefined): string[] {
	return value?.type === LocalFilterType.AnyOf ? [...value.keys] : [];
}

/**
 * "Any of": the value of the chosen keys. Nothing chosen means the filter is off. The keys are made
 * texts: the components of the kit give numbers too.
 */
export function anyOfValueOf(keys: readonly (string | number)[] | null): LocalFilterValue | null {
	return keys && keys.length > 0 ? { type: LocalFilterType.AnyOf, keys: keys.map(String) } : null;
}

/** A range: the bounds for the slider. With the filter off there is no bound on either side. */
export function selectedRangeOf(
	value: LocalFilterValue | undefined,
): readonly [number | null, number | null] {
	return value?.type === LocalFilterType.Range ? [value.from, value.to] : [null, null];
}

/**
 * A range: the value of the bounds of the slider. With no bound on either side the filter is off.
 */
export function rangeValueOf(
	range: readonly [number | null, number | null],
): LocalFilterValue | null {
	const [from, to] = range;
	return from === null && to === null ? null : { type: LocalFilterType.Range, from, to };
}

/**
 * A range: the distribution for the histogram of the slider, the number of each option as many
 * times as it has records now. The filter's own bounds don't count, so the histogram also shows
 * what lies outside of the chosen part.
 */
export function distributionOf(options: readonly { key: string; count: number }[]): number[] {
	const values: number[] = [];
	for (const option of options) {
		const number = Number(option.key);
		for (let n = 0; n < option.count; n++) values.push(number);
	}
	return values;
}

/** Yes or no: which answer is chosen, by the key of its option. */
export function selectedAnswerOf(value: LocalFilterValue | undefined): string | null {
	if (value?.type !== LocalFilterType.Boolean) return null;
	return value.answer ? BOOLEAN_YES : BOOLEAN_NO;
}

/** Yes or no: the value of the chosen answer. With no answer the filter is off. */
export function booleanValueOf(answer: string | number | null): LocalFilterValue | null {
	if (answer !== BOOLEAN_YES && answer !== BOOLEAN_NO) return null;
	return { type: LocalFilterType.Boolean, answer: answer === BOOLEAN_YES };
}
