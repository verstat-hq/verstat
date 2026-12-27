/**
 * The codes by which sign-in alone refuses. The common ones, `ErrorCode`, are declared by the
 * contract, `@verstat/contract`: nobody has signed in, too many requests, an error of the fields.
 */
export enum AuthErrorCode {
	/** The email or the password is wrong. Which of them isn't said, on purpose. */
	InvalidCredentials = "INVALID_CREDENTIALS",
	EmailTaken = "EMAIL_TAKEN",
}
