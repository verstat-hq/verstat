import type { CollectionName, ValidationErrorDetail } from "@verstat/contract";
import {
	type Dispatch,
	type SetStateAction,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { type ApiError, normalizeApiError, reportApiError, toFieldErrors } from "../api/index.js";

// What `useEntity` is made of: the life of a reading, `useReadRunner`, and the life of a writing,
// `useMutationRunner`.
//
// Neither starts anything by itself: a screen calls, and they carry it out. They know nothing of the
// screen or of its filters: the parameters come as arguments, at the moment of a call.
//
// Both are public, for a method of an entity that isn't one of the usual ones. A hook of the project
// takes one of them, and the method gets the same flags, the same cancelling and the same channel of
// errors as the rest. Otherwise every such method would invent a state of loading of its own. With
// them goes `useResetOnKeyChange`, below: the data of one owner are never drawn under another.

/** What was read, for the channel of errors. `custom` is a method beside the usual ones. */
type ReadOperation = "list" | "item" | "custom";

export interface ReadRunner<T> {
	/** What was read. Before the first call it is `empty`. */
	data: T;
	/**
	 * Writes into `data` by hand, such as to clear it when the record is deleted. It is the setter of
	 * `useState`, so it takes a value or a function of the current one: the function lets a method
	 * look at the state without having it among its dependencies.
	 */
	setData: Dispatch<SetStateAction<T>>;
	/** A reading is on its way. */
	isLoading: boolean;
	/** A reading has succeeded at least once: it tells "there is nothing" from "not read yet". */
	isLoaded: boolean;
	error: ApiError | null;
	fieldErrors: ReadonlyMap<string, ValidationErrorDetail>;
	/**
	 * Reads. The result is **returned**, and put into `data` as well: a new state isn't seen until
	 * the next render, so the caller goes on with what is returned. `null` means that the reading
	 * failed or was cancelled.
	 */
	run: (fetch: (signal: AbortSignal) => Promise<T>) => Promise<T | null>;
	/** Returns to the start: the address of what is read has changed. */
	reset: () => void;
}

/**
 * The life of a reading: its state, its flags, the channel of errors, and the cancelling.
 *
 * The last **request** wins, and not the last **answer**: every `run` cancels the one before it, and
 * looks at `signal.aborted` after it has waited. Two calls write into one `data`, so no other rule
 * gives the right result.
 */
export function useReadRunner<T>(
	empty: T,
	collection: CollectionName,
	operation: ReadOperation,
): ReadRunner<T> {
	const [data, setData] = useState<T>(empty);
	const [isLoading, setIsLoading] = useState(false);
	const [isLoaded, setIsLoaded] = useState(false);
	const [error, setError] = useState<ApiError | null>(null);

	const activeController = useRef<AbortController | null>(null);
	const emptyRef = useRef(empty);
	emptyRef.current = empty;

	// A component that goes away cancels what is on its way: there is no state left to write into.
	useEffect(() => () => activeController.current?.abort(), []);

	const run = useCallback(
		async (fetch: (signal: AbortSignal) => Promise<T>): Promise<T | null> => {
			activeController.current?.abort();
			const controller = new AbortController();
			activeController.current = controller;
			const { signal } = controller;

			setIsLoading(true);
			setError(null);

			try {
				const result = await fetch(signal);
				if (signal.aborted) return null;
				setData(result);
				setIsLoaded(true);
				return result;
			} catch (err) {
				// The client may be the project's own, and throw anything, down to the bare error of
				// `fetch`. Only an error brought to one form has flags such as `isSilent`.
				const apiErr = await normalizeApiError(err);
				// A newer reading has replaced this one: nobody needs its failure, nor its answer.
				if (signal.aborted) return null;
				// A cancelling that didn't come from here isn't shown either.
				if (!apiErr.isSilent) setError(apiErr);
				// The channel itself leaves out what was cancelled and what belongs to a form.
				reportApiError({ error: apiErr, operation, collection });
				return null;
			} finally {
				if (!signal.aborted) setIsLoading(false);
			}
		},
		[collection, operation],
	);

	const reset = useCallback(() => {
		activeController.current?.abort();
		setData(emptyRef.current);
		setIsLoaded(false);
		setIsLoading(false);
		setError(null);
	}, []);

	const fieldErrors = useMemo(() => toFieldErrors(error), [error]);

	return { data, setData, isLoading, isLoaded, error, fieldErrors, run, reset };
}

/** The kind of a writing: which of the flags is up while it goes on. */
export type MutationKind = "create" | "update" | "delete";

export interface MutationFlags {
	/** A `create` called here is on its way. */
	isCreating: boolean;
	/** An `update` called here is on its way. */
	isUpdating: boolean;
	/** A `remove` called here is on its way. */
	isDeleting: boolean;
	/** Any of the three is on its way. */
	isMutating: boolean;
}

export interface MutationRunner {
	flags: MutationFlags;
	error: ApiError | null;
	fieldErrors: ReadonlyMap<string, ValidationErrorDetail>;
	reset: () => void;
	/**
	 * Writes under the flag of `kind`. The promise **always resolves**: on a failure it gives `null`,
	 * and the error is in the state and in the channel.
	 */
	run: <T>(kind: MutationKind, fn: () => Promise<T>) => Promise<T | null>;
}

/**
 * The life of a writing: a flag for each kind, and not one for all. With one flag a deletion would
 * switch the button of saving off, and the other way round.
 *
 * It counts the calls, and doesn't keep a boolean: of two deletions in a row, the first to end
 * doesn't put `isDeleting` down.
 *
 * An error isn't thrown: a screen doesn't have to wrap every writing into `try` and `catch` to be
 * safe from an unhandled rejection. It gets `null` as the sign of a failure, and the error is in the
 * state and in the channel.
 */
export function useMutationRunner(collection: CollectionName): MutationRunner {
	const [pending, setPending] = useState<Record<MutationKind, number>>({
		create: 0,
		update: 0,
		delete: 0,
	});
	const [error, setError] = useState<ApiError | null>(null);

	const run = useCallback(
		async <T>(kind: MutationKind, fn: () => Promise<T>): Promise<T | null> => {
			setPending((prev) => ({ ...prev, [kind]: prev[kind] + 1 }));
			setError(null);
			try {
				return await fn();
			} catch (err) {
				const apiErr = await normalizeApiError(err);
				setError(apiErr);
				// The channel itself leaves an error of validation out: a form shows it by `fieldErrors`.
				reportApiError({ error: apiErr, operation: kind, collection });
				return null;
			} finally {
				setPending((prev) => ({ ...prev, [kind]: prev[kind] - 1 }));
			}
		},
		[collection],
	);

	const reset = useCallback(() => setError(null), []);

	const flags = useMemo<MutationFlags>(() => {
		const isCreating = pending.create > 0;
		const isUpdating = pending.update > 0;
		const isDeleting = pending.delete > 0;
		return {
			isCreating,
			isUpdating,
			isDeleting,
			isMutating: isCreating || isUpdating || isDeleting,
		};
	}, [pending]);

	const fieldErrors = useMemo(() => toFieldErrors(error), [error]);

	return { flags, error, fieldErrors, reset, run };
}

/**
 * Resets the state when the address of what is read changes, during the render, as React advises for
 * a state that follows a prop. React throws the result of this render away and renders again at
 * once, so the data of the former address are never seen. An effect would be late: a frame with the
 * old data under the new address would be drawn, and an effect that fills a form in would take the
 * former record.
 *
 * Public, as the runners are: `useEntity` resets its own records alone, and what a method of a
 * project has read is reset by the hook that holds it.
 *
 * @param key The address as a string: whose the data are, and of which parent.
 * @param reset It runs in the middle of a render, so it may only call the setters of the same
 *   component: `reset` of the runners taken there, and nothing outside.
 */
export function useResetOnKeyChange(key: string | null, reset: () => void): void {
	const [prevKey, setPrevKey] = useState(key);
	if (prevKey !== key) {
		setPrevKey(key);
		reset();
	}
}
