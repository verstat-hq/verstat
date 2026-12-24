/**
 * A text of `Intl` with its first letter in capitals, by the rules of its language: "листопад
 * 2026 р." → "Листопад 2026 р.". The rest stays as it is, where the class `capitalize` raises the
 * first letter of every word, the mark of the year in «2026 р.» too.
 *
 * Only a letter that has a capital for the start of a word changes — in Unicode, one that changes
 * when titlecased. A text that begins with a digit stays as it is, and so does a script without
 * such capitals: Georgian has capitals, mtavruli, but writes a whole word in them, never its first
 * letter alone.
 */
export function capitalizeFirst(text: string, locale: string): string {
	return text.replace(/^\p{Changes_When_Titlecased}/u, (first) => first.toLocaleUpperCase(locale));
}
