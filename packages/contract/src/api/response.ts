// The one form of every answer of an API. It lives in the contract because both sides need its
// types: a server writes an answer by them, and a front end reads it by them.

/**
 * What is known of the answer itself, and not of the data, such as the moment it was put together.
 * A server gives `{}` unless an endpoint has something to say, and what that is, the endpoint decides.
 */
export type ResponseMeta = Record<string, unknown>;

export type ApiResponse<TData> = {
	data: TData;
	meta: ResponseMeta;
};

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
