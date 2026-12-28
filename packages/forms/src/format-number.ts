/**
 * A number for a person: the fraction as the language writes it, and the thousands apart only from
 * ten thousand on, so that a year or a number of a document isn't read as "2,024".
 */
export function formatNumber(value: number, locale: string): string {
	return new Intl.NumberFormat(locale, {
		maximumFractionDigits: 20,
		useGrouping: Math.abs(value) >= 10_000,
	}).format(value);
}
