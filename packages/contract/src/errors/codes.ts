/**
 * The common codes of the errors of an API: those any server may give.
 *
 * Every other part of the framework or of a product declares its own codes at home: they have no
 * place here, since a project that doesn't use the part has no need to know of them. So the code in
 * an answer is a string, and not a member of this list.
 */
export enum ErrorCode {
	Unauthorized = "UNAUTHORIZED",
	Forbidden = "FORBIDDEN",
	ValidationError = "VALIDATION_ERROR",
	RouteNotFound = "ROUTE_NOT_FOUND",
	EntityNotFound = "ENTITY_NOT_FOUND",
	/** The deletion is forbidden: other records refer to this one (`ON DELETE RESTRICT`). */
	EntityInUse = "ENTITY_IN_USE",
	/** The record refers to an entity that doesn't exist (a foreign key broken on writing). */
	RelatedEntityNotFound = "RELATED_ENTITY_NOT_FOUND",
	/** Too many requests from one address in a window (429); how long to wait is in `Retry-After`. */
	RateLimited = "RATE_LIMITED",
	Internal = "INTERNAL_ERROR",
}

/**
 * The codes of the details of an error of validation, `ValidationErrorDetail.code`. An interface
 * picks the text under a field by them.
 *
 * The codes of values, such as money, a duration and a week, are declared by `@verstat/values`: its
 * schemas give them, and not this package.
 */
export enum ValidationErrorCode {
	/** The field isn't filled in: there is no value, or it is `null` or an empty string. */
	Required = "REQUIRED",
	TooShort = "TOO_SHORT",
	TooLong = "TOO_LONG",
	TooSmall = "TOO_SMALL",
	TooBig = "TOO_BIG",
	/** There is a value, but of the wrong type: a text for a number, a fraction for an integer. */
	InvalidType = "INVALID_TYPE",
	InvalidEmail = "INVALID_EMAIL",
	InvalidFormat = "INVALID_FORMAT",
	InvalidUuid = "INVALID_UUID",
	InvalidDatetime = "INVALID_DATETIME",
	/** A calendar date that isn't written as YYYY-MM-DD, or doesn't exist (31 February). */
	InvalidDate = "INVALID_DATE",
	InvalidOption = "INVALID_OPTION",
	/** The number isn't a multiple of the step of the field (`.multipleOf()`). */
	NotMultipleOf = "NOT_MULTIPLE_OF",
	/** The object has fields the schema doesn't know (`z.strictObject`). */
	UnrecognizedKeys = "UNRECOGNIZED_KEYS",
	/** The value fits none of the variants (`z.union`). */
	InvalidUnion = "INVALID_UNION",
	/** A `.refine()` check gave no code of its own. */
	Custom = "CUSTOM_VALIDATION_ERROR",
	NotFound = "NOT_FOUND",
	/**
	 * The value or the record is taken: other entities refer to the record, so it can't be deleted;
	 * or the value of the field has to be the only one, and another record already has it.
	 */
	InUse = "IN_USE",
	/** The link is there already: the existing one has to be taken off first. */
	AlreadyLinked = "ALREADY_LINKED",
	/**
	 * The value makes no sense without another one, which the object doesn't have: an option that
	 * works only on top of another option.
	 *
	 * It isn't `REQUIRED`: the field wasn't empty. What is missing is not the value itself but what
	 * it presumes. `params.missing` lists exactly what: without the list an interface says "you
	 * can't", and doesn't say what to do.
	 */
	DependencyMissing = "DEPENDENCY_MISSING",
	MaxPeriodExceeded = "MAX_PERIOD_EXCEEDED",
}

/**
 * The errors that happen BEFORE a proper answer of the server comes. Their source is the client or
 * the network: a server never gives these codes.
 */
export enum TransportErrorCode {
	NetworkError = "NETWORK_ERROR",
	Timeout = "TIMEOUT",
	Aborted = "ABORTED",
	BadResponse = "BAD_RESPONSE",
	Unknown = "UNKNOWN",
}
