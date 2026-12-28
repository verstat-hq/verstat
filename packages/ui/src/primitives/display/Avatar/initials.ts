/** The first letter of a word, with the marks that belong to it; what stands before it is passed over. */
const FIRST_LETTER = /\p{L}\p{M}*/u;

/**
 * The initials of a name: the first letters of its first two words, or one for an email. What has no
 * letters in it, such as a number, isn't a word. Empty, when there are none.
 */
export function initials(name: string): string {
	const letters = name
		.trim()
		.split(/\s+/)
		.map((word) => word.match(FIRST_LETTER)?.[0])
		.filter((letter) => letter !== undefined);
	return letters.slice(0, 2).join("").toLocaleUpperCase();
}
