import { ErrorCode, TransportErrorCode, type ValidationErrorDetail } from "@verstat/contract";

/**
 * The one class of an error of an API. A refusal of the server, `{ error: { code, message, details } }`,
 * and a failure of the network both come as it, with a `code` that a program reads.
 *
 * The code is a string and not a member of an enum: the contract names the common codes and those of
 * the network, `ErrorCode` and `TransportErrorCode`, and a product adds its own.
 *
 * `details` stay as the server sent them: whoever shows an error picks the words by `detail.code`
 * and `detail.params`.
 *
 * `cause` is what was thrown, when the error was made of an exception: with its own stack, which
 * leads to a mistake in the code of the application. A refusal of the server has none.
 */
export class ApiError extends Error {
	constructor(
		public readonly code: string,
		message: string,
		public readonly status?: number,
		public readonly details?: ValidationErrorDetail[],
		options?: ErrorOptions,
	) {
		super(message, options);
		this.name = "ApiError";
	}

	/**
	 * The request was cancelled on purpose: the component is gone, the owner of the data has changed,
	 * or a newer reading has replaced this one. There is nothing to tell a person.
	 */
	get isSilent(): boolean {
		return this.code === TransportErrorCode.Aborted;
	}

	/**
	 * An error of the fields, of a form or of the parameters of a list. It is addressed to certain
	 * controls and not to a person in general: a form shows it by `fieldErrors`, and it never goes to
	 * the channel `onError`.
	 */
	get isValidation(): boolean {
		return this.code === ErrorCode.ValidationError;
	}

	/** A failure that may pass by itself, of the network or of time: it makes sense to try again. */
	get isRetryable(): boolean {
		return (
			this.code === TransportErrorCode.NetworkError || this.code === TransportErrorCode.Timeout
		);
	}
}
