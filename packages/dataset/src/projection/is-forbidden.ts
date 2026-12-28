import { ApiError } from "@verstat/api-client";

/**
 * A refusal by a permission, and not a failure. There is no use in trying again, and the records
 * read before don't stay with it: the permission was taken away, so the person may not see them any
 * more.
 */
export function isForbidden(error: unknown): boolean {
	return error instanceof ApiError && error.status === 403;
}
