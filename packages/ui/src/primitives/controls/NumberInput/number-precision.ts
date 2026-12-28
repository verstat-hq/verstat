/** `toFixed` takes no more digits than this. */
const MAX_DECIMALS = 100;

/**
 * Counts the digits of a number after the decimal point. JavaScript writes a very small or a very
 * large number in the exponential form, and its digits are those of the mantissa moved by the
 * exponent: `1.5e-7` has 8, and `1.5e+21` none.
 */
function decimalsOf(num: number): number {
	if (!Number.isFinite(num)) return 0;
	const [mantissa = "", exponent = "0"] = num.toString().split("e");
	const [, fraction = ""] = mantissa.split(".");
	const decimals = fraction.length - Number.parseInt(exponent, 10);
	return Math.min(Math.max(0, decimals), MAX_DECIMALS);
}

/** The nearest multiple of `multipleOf`. */
export function roundToMultiple(val: number, multipleOf: number): number {
	const rounded = Math.round(val / multipleOf) * multipleOf;
	return Number.parseFloat(rounded.toFixed(decimalsOf(multipleOf)));
}

/**
 * Adds a step without the noise of binary fractions, `0.1 + 0.2 = 0.30000000000000004`: a sum has
 * as many digits after the point as the longer of the two.
 */
export function addStep(val: number, delta: number): number {
	const decimals = Math.max(decimalsOf(val), decimalsOf(delta));
	return Number.parseFloat((val + delta).toFixed(decimals));
}

/**
 * The precision a step is written with: 1 for `5`, 0.01 for `0.25`. For the field of a slider, whose
 * values are those of its step.
 */
export function precisionOfStep(step: number): number {
	return Number.parseFloat(`1e-${decimalsOf(step)}`);
}

/** A number as a person types it: `0.00000015`, and not `1.5e-7`, which the field refuses. */
export function toText(num: number): string {
	const text = String(num);
	return text.includes("e-") ? num.toFixed(decimalsOf(num)) : text;
}
