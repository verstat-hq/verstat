/**
 * The branded type of an amount of money.
 *
 * A string, not a number: binary floating point is unfit for money
 * (`0.1 + 0.2 = 0.30000000000000004`, `800 * 1.15 = 919.9999999999999`), and an integer count of
 * minor units can't be told from major units, cents from dollars, in a dump, a log or a report —
 * and an error of ×100 is the most expensive error money can have.
 *
 * In the contract and in the application, money is a canonical decimal string. Minor units live
 * only inside parsing.
 */
export type Money = string & { readonly __brand: unique symbol };

/** A type assertion constructor: casts a string that has already been validated. */
export function toMoney(val: string): Money {
	return val as Money;
}
