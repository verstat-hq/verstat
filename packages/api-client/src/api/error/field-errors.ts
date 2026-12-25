import type { ValidationErrorDetail } from "@verstat/contract";
import type { ApiError } from "./api-error.js";

/** One empty map for every "no errors of fields", so that a render doesn't make a new one. */
const EMPTY: ReadonlyMap<string, ValidationErrorDetail> = new Map();

/**
 * Lays `ApiError.details` out as a map from a field to its detail, for the controls of a form. An
 * error of any other kind — of the network, of the server, of a record that isn't there — gives an
 * empty map: its place is the channel, and not a field.
 *
 * "No errors" is always one and the same map, so it is safe among the dependencies of an effect.
 */
export function toFieldErrors(error: ApiError | null): ReadonlyMap<string, ValidationErrorDetail> {
	if (!error?.isValidation || !error.details?.length) return EMPTY;

	const map = new Map<string, ValidationErrorDetail>();
	for (const detail of error.details) {
		// The first detail of a field wins: a control has room for one message.
		if (!map.has(detail.field)) map.set(detail.field, detail);
	}
	return map;
}
