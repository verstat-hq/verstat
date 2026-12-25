/**
 * The values of a native TypeScript enum, as an array.
 * It gives a non-empty tuple, the form that `z.enum()` and `text({ enum })` of Drizzle take.
 *
 * @example
 * enum Priority { Low = "low", High = "high" }
 * const values = enumValues(Priority); // ["low", "high"] as [Priority, ...Priority[]]
 * z.enum(values)                       // zod
 * text("priority", { enum: values })   // Drizzle
 */
export function enumValues<T extends Record<string, string>>(
	enumObj: T,
): [T[keyof T], ...T[keyof T][]] {
	return Object.values(enumObj) as [T[keyof T], ...T[keyof T][]];
}
