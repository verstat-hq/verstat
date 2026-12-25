// @vitest-environment happy-dom

import { act, renderHook, waitFor } from "@testing-library/react";
import { TransportErrorCode } from "@verstat/contract";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setApiErrorHandler } from "../api/error/error-channel.js";
import { ApiError } from "../api/index.js";
import { useMutationRunner, useReadRunner } from "./lifecycle.js";

/**
 * `useReadRunner` is public: a method of an entity beside the usual ones takes it in a hook of the
 * project, and doesn't invent a state of loading. The data may be anything then: here they are a map
 * from an `id` to a number, and not the records of a model.
 */
type Counts = Record<string, number>;
const EMPTY: Counts = {};

describe("useReadRunner for a method of one's own", () => {
	afterEach(() => setApiErrorHandler(null));

	it("returns what was read, and puts it into data", async () => {
		const { result } = renderHook(() => useReadRunner<Counts>(EMPTY, "customers", "custom"));
		expect(result.current.data).toBe(EMPTY);

		let returned: unknown;
		await act(async () => {
			returned = await result.current.run(async () => ({ c1: 3 }));
		});

		expect(returned).toEqual({ c1: 3 });
		expect(result.current.data).toEqual({ c1: 3 });
		expect(result.current.isLoaded).toBe(true);
		expect(result.current.isLoading).toBe(false);
	});

	it("a failure goes to the channel with the operation custom", async () => {
		const onError = vi.fn();
		setApiErrorHandler(onError);
		const boom = new ApiError(TransportErrorCode.NetworkError, "network down");

		const { result } = renderHook(() => useReadRunner<Counts>(EMPTY, "customers", "custom"));
		await act(async () => {
			await expect(result.current.run(() => Promise.reject(boom))).resolves.toBeNull();
		});

		expect(onError).toHaveBeenCalledWith({
			error: boom,
			operation: "custom",
			collection: "customers",
		});
		expect(result.current.error).toBe(boom);
	});

	it("a new call cancels the one before it", async () => {
		const signals: AbortSignal[] = [];
		const { result } = renderHook(() => useReadRunner<Counts>(EMPTY, "customers", "custom"));

		const hang = (signal: AbortSignal) => {
			signals.push(signal);
			return new Promise<Counts>(() => {});
		};
		act(() => {
			void result.current.run(hang);
		});
		act(() => {
			void result.current.run(hang);
		});

		await waitFor(() => expect(signals).toHaveLength(2));
		expect(signals[0]?.aborted).toBe(true);
		expect(signals[1]?.aborted).toBe(false);
	});

	/**
	 * A project writes a client of its own, and it may throw anything. The hooks bring the error to
	 * one form themselves: otherwise a cancelled request, which has no flag `isSilent` then, would be
	 * shown to a person as a failure.
	 */
	describe("the client threw something that isn't an ApiError", () => {
		it("a reading cancelled by the next one is no event: no error, nothing in the channel", async () => {
			const onError = vi.fn();
			setApiErrorHandler(onError);
			const { result } = renderHook(() => useReadRunner<Counts>(EMPTY, "customers", "custom"));

			await act(async () => {
				const cancelled = result.current.run(
					(signal) =>
						new Promise<Counts>((_, reject) => {
							signal.addEventListener("abort", () => reject(new DOMException("", "AbortError")));
						}),
				);
				const latest = result.current.run(async () => ({ c1: 1 }));
				expect(await cancelled).toBeNull();
				expect(await latest).toEqual({ c1: 1 });
			});

			expect(result.current.data).toEqual({ c1: 1 });
			expect(result.current.error).toBeNull();
			expect(result.current.isLoading).toBe(false);
			expect(onError).not.toHaveBeenCalled();
		});

		it("a late failure of a former reading doesn't spoil the new one, even when the client ignores the signal", async () => {
			const onError = vi.fn();
			setApiErrorHandler(onError);
			const { result } = renderHook(() => useReadRunner<Counts>(EMPTY, "customers", "custom"));

			await act(async () => {
				let fail!: (reason: unknown) => void;
				const stale = result.current.run(
					() =>
						new Promise<Counts>((_, reject) => {
							fail = reject;
						}),
				);
				await result.current.run(async () => ({ c1: 1 }));
				fail(new Error("500"));
				expect(await stale).toBeNull();
			});

			expect(result.current.data).toEqual({ c1: 1 });
			expect(result.current.error).toBeNull();
			expect(onError).not.toHaveBeenCalled();
		});

		it("a broken network is an ApiError worth trying again, in a reading and in a writing", async () => {
			const onError = vi.fn();
			setApiErrorHandler(onError);
			const noNetwork = () => Promise.reject(new TypeError("Failed to fetch"));
			const { result } = renderHook(() => ({
				read: useReadRunner<Counts>(EMPTY, "customers", "custom"),
				write: useMutationRunner("customers"),
			}));

			await act(async () => {
				await result.current.read.run(noNetwork);
				await result.current.write.run("update", noNetwork);
			});

			for (const error of [result.current.read.error, result.current.write.error]) {
				expect(error).toBeInstanceOf(ApiError);
				expect(error?.code).toBe(TransportErrorCode.NetworkError);
				expect(error?.isRetryable).toBe(true);
			}
			expect(onError).toHaveBeenCalledTimes(2);
		});
	});
});
