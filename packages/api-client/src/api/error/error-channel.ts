import type { CollectionName } from "@verstat/contract";
import type { ApiError } from "./api-error.js";

/**
 * What was being done when it failed: the context of a message for a person. `custom` is a method of
 * an entity beside the usual ones: a total, a summary, a map of values.
 */
export type DataOperation = "list" | "item" | "create" | "update" | "delete" | "custom";

export interface ApiErrorReport {
	/** The error, already brought to one form. */
	error: ApiError;
	/** What was being done when it failed. */
	operation: DataOperation;
	/** The collection the operation belongs to, such as `orders`. */
	collection: CollectionName;
}

export type ApiErrorHandler = (report: ApiErrorReport) => void;

let handler: ApiErrorHandler | null = null;

/**
 * Sets the handler of the channel. Internal: `configureApiClient` calls it, and the tests of the
 * package. The index doesn't export it, or an application would have two places to set one thing.
 */
export function setApiErrorHandler(next: ApiErrorHandler | null): void {
	handler = next;
}

/**
 * The one channel of the errors of the data. A hook puts an error into its state and reports it
 * here too, and the application decides whether to show it: the data know nothing of snackbars.
 *
 * Two kinds of errors are stopped here, so that the rule is one for every hook:
 * - `isSilent`, a cancelled request, which isn't an event for a person;
 * - `isValidation`, which is addressed to certain controls: a form shows it by `fieldErrors`, and in
 *   a snackbar it would be a useless copy.
 */
export function reportApiError(report: ApiErrorReport): void {
	if (report.error.isSilent || report.error.isValidation) return;
	handler?.(report);
}
