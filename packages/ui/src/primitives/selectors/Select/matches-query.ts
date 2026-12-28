/** A query of digits, with what people put between them: `067 123`, `(067) 123-45`, `+380 67`. */
const NUMBER_QUERY = /^[+\d\s()-]*\d[+\d\s()-]*$/;

/** `12-34` → `1234`, while the minus of `-5` stays. */
function joinByHyphen(text: string): string {
	return text.replace(/(\d)-+(?=\d)/g, "$1");
}

/**
 * Whether a line of an item has what is looked for. A number is found however it is grouped, in the
 * line or in the query: a phone is shown as `+380 67 123 4567`, and typed as `0671234567`.
 *
 * Case is folded with `toLocaleLowerCase`: in some languages, such as Turkish, it folds differently
 * from English, and `toLowerCase` silently misses.
 */
export function matchesQuery(line: string, query: string): boolean {
	const text = line.toLocaleLowerCase();
	const words = query.trim().toLocaleLowerCase();
	if (text.includes(words)) return true;
	if (!NUMBER_QUERY.test(words)) return false;

	return text
		.replace(/(\d)[\s()-]+(?=\d)/g, "$1")
		.includes(joinByHyphen(words.replace(/[\s()]+/g, "")));
}
