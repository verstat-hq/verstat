import { ApiError, toFieldErrors, type UseEntityResult } from "@verstat/api-client";
import type { AnyModel } from "@verstat/contract";
import { useCallback, useMemo, useRef, useState } from "react";
import { isDevelopment } from "../is-development.js";
import type { FieldIssue } from "./check-field.js";
import type { FormValues } from "./form-values.js";

/** What a form knows of a saving: whether it is a creation or a change, and of which record. */
export interface FormSubmitContext {
	mode: "create" | "edit";
	entityId: string | null;
}

/**
 * The way of a form to data that have no hook of an entity: a foreign server, an operation on several
 * records, the memory of a page. Two functions, to read and to save; the waiting, the refusal, the
 * errors of the fields and the second try are the form's.
 *
 * ```ts
 * const port: FormDataPort<Order> = {
 * 	load: (id) => ordersApi.read(id),
 * 	submit: (body, { entityId }) =>
 * 		entityId ? ordersApi.change(entityId, body) : ordersApi.create(body),
 * };
 * ```
 */
export interface FormDataPort<TSaved = unknown> {
	/**
	 * Read the record to change. A form that only creates doesn't need it. An exception, `null` and
	 * `undefined` all mean that it couldn't be read: the form says so, and offers to try again.
	 */
	load?: (entityId: string) => Promise<unknown>;

	/**
	 * Save the body the form has put together. **It returned: saved,** whatever it returned, nothing
	 * included; what it returned comes to `onSaved`. **It threw: not saved.**
	 *
	 * The errors of the fields are taken from an `ApiError` with `details`, where the address is the
	 * name of the field:
	 *
	 * ```ts
	 * throw new ApiError(ErrorCode.ValidationError, "number is taken", 409, [
	 * 	{ field: "number", code: ValidationErrorCode.InUse },
	 * ]);
	 * ```
	 *
	 * Anything else is a refusal as a whole: it stands above the buttons, and what was entered stays.
	 */
	submit: (body: FormValues, context: FormSubmitContext) => Promise<TSaved>;
}

/** The way to the data as the engine sees it: the same for a hook of an entity and for a port. */
export interface FormSource {
	load: (entityId: string) => Promise<unknown>;
	/** `null` means that it wasn't saved; the reason comes in `error` and `fieldErrors`. */
	send: (body: FormValues, context: FormSubmitContext) => Promise<{ saved: unknown } | null>;
	/** The refusal of the last saving. */
	error: Error | null;
	/** The same, by the names of the fields. */
	fieldErrors: ReadonlyMap<string, FieldIssue>;
	/** Forget the refusal: a new saving has begun. */
	forget: () => void;
}

/** A request that was cancelled is no refusal: there is nothing to tell a person. */
function isSilent(error: Error | null): boolean {
	return error instanceof ApiError && error.isSilent;
}

/**
 * Bring a hook of an entity or a port to one form.
 *
 * A hook of an entity throws nothing: it gives `null`, and keeps the reason in its own state. A port
 * throws, and its state is kept here.
 */
export function useFormSource(
	entity: UseEntityResult<AnyModel> | undefined,
	port: FormDataPort | undefined,
): FormSource {
	// Through a ref: both a hook of an entity and a port written as a literal are new objects at every
	// render, and reading and saving have to keep their references, as the first values depend on them.
	const current = useRef({ entity, port });
	current.current = { entity, port };

	const [portError, setPortError] = useState<Error | null>(null);

	const load = useCallback(async (entityId: string): Promise<unknown> => {
		const { entity, port } = current.current;
		return port ? port.load?.(entityId) : entity?.getItem(entityId);
	}, []);

	const send = useCallback<FormSource["send"]>(async (body, context) => {
		const { entity, port } = current.current;

		if (port) {
			try {
				return { saved: await port.submit(body, context) };
			} catch (cause) {
				// An `ApiError` is an answer. Anything else may be a mistake in the port itself, and the
				// words a person sees don't tell it from a failure of the server.
				if (isDevelopment() && !(cause instanceof ApiError)) {
					console.error("@verstat/forms: `submit` of the port threw, and nothing is saved.", cause);
				}
				setPortError(cause instanceof Error ? cause : new Error(String(cause)));
				return null;
			}
		}

		const saved =
			context.entityId === null
				? await entity?.create(body as never)
				: await entity?.update(context.entityId, body as never);
		return saved === null ? null : { saved };
	}, []);

	const forget = useCallback(() => {
		setPortError(null);
		current.current.entity?.resetMutation();
	}, []);

	const failure = port ? portError : (entity?.mutationError ?? null);
	const error = isSilent(failure) ? null : failure;

	const fieldErrors = useMemo(
		() => toFieldErrors(error instanceof ApiError ? error : null),
		[error],
	);

	return { load, send, error, fieldErrors, forget };
}
