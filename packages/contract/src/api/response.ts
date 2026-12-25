// The one form of every answer of an API. It lives in the contract because both sides need its
// types: a server writes an answer by them, and a front end reads it by them.

import type { CollectionName } from "../model/collection-name.js";

export type ResponseMeta = {
	/**
	 * The version of the collection, ONLY in the list of a collection that is kept as a whole. A
	 * change, a single record and a list read by a query have none.
	 */
	version?: number;
};

export type ApiResponse<TData> = {
	data: TData;
	meta: ResponseMeta;
};

/**
 * A flat map of the versions of collections: `{ orders: 42, services: 7 }`. Only the collections
 * that have changed are there; one that is missing has the version 0.
 */
export type SyncStatus = Partial<Record<CollectionName, number>>;

/** What is wrong with one field: a detail of an error of validation. */
export type ValidationErrorDetail = {
	field: string;
	code: string;
	params?: Record<string, unknown>;
};

/** The one contract of the errors of an API. */
export type ApiErrorResponse = {
	error: {
		code: string;
		message?: string;
		details?: ValidationErrorDetail[];
	};
};
