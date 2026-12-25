// @vitest-environment happy-dom

import { act, render, renderHook, waitFor } from "@testing-library/react";
import { ErrorCode, TransportErrorCode } from "@verstat/contract";
import type { catalogFixture } from "@verstat/contract/testing";
import { toIsoDuration, toMoney } from "@verstat/values";
import { useEffect } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setApiErrorHandler } from "../api/error/error-channel.js";
import { ApiError, type InferCreate } from "../api/index.js";
import type { BaseRepository } from "../repositories/index.js";
import { type CompanyOwner, companyPlace, withCompany } from "../test/company-place.js";
import { useEntity } from "./use-entity.js";

type M = typeof catalogFixture;

/**
 * The body of a creation. The fields of the model are not what these tests are about: they are about
 * reading and writing, races and errors.
 */
function newItem(name: string, price: string): InferCreate<M> {
	return { name, price: toMoney(price), duration: toIsoDuration("PT1H"), isActive: true };
}

function mockRepo(naturalKey?: string) {
	const getAll = vi.fn().mockResolvedValue({ data: [] });
	const getById = vi.fn().mockResolvedValue({ data: { id: "s1", name: "A", price: 10 } });
	const create = vi.fn().mockResolvedValue({ data: { id: "s9", name: "New", price: 1 } });
	const update = vi.fn().mockResolvedValue({ data: { id: "s1", name: "B", price: 20 } });
	const del = vi.fn().mockResolvedValue({ data: { success: true } });
	const repo = {
		getAll,
		getById,
		create,
		update,
		delete: del,
		collection: "services",
		place: companyPlace,
		// A repository hands the name of the key over from the model: the hook has no other way to
		// know whether to build the second index.
		naturalKey,
	} as unknown as BaseRepository<M, CompanyOwner>;
	return { repo, getAll, getById, create, update, del };
}

interface ScreenProps {
	repo: BaseRepository<M, CompanyOwner>;
	onRender: () => void;
}

/** Exactly how a screen uses the hook: an effect that depends on the method it calls. */
function Screen({ repo, onRender }: ScreenProps): null {
	onRender();
	const { getList } = useEntity(repo);
	useEffect(() => {
		void getList();
	}, [getList]);
	return null;
}

describe("useEntity", () => {
	// The channel is one for the module, so the handler is taken off, and the tests don't leak.
	afterEach(() => setApiErrorHandler(null));

	describe("it is the screen that reads", () => {
		it("reads nothing by itself: without a call of a method there are no requests", async () => {
			const { repo, getAll, getById } = mockRepo();
			renderHook(() => useEntity(repo), { wrapper: withCompany("cmp_1") });

			// The effects get their chance to run: there should be none that reads.
			await act(async () => {});
			expect(getAll).not.toHaveBeenCalled();
			expect(getById).not.toHaveBeenCalled();
		});

		it("getList returns the result AND puts it into items and itemsById", async () => {
			const { repo, getAll } = mockRepo();
			const data = [
				{ id: "s1", name: "A" },
				{ id: "s2", name: "B" },
			];
			getAll.mockResolvedValue({ data });

			const { result } = renderHook(() => useEntity(repo), { wrapper: withCompany("cmp_1") });

			let returned: unknown;
			await act(async () => {
				// What is returned is what a caller goes on with: the state is still the old one here.
				returned = await result.current.getList();
			});

			expect(returned).toEqual(data);
			expect(result.current.items).toEqual(data);
			expect(result.current.itemsById.get("s2")).toEqual({ id: "s2", name: "B" });
			expect(result.current.isLoadedList).toBe(true);
		});

		it("with a natural key declared, the list is laid out by it too", async () => {
			// The second index is for records brought from another system: they are put together by the
			// identifier they have there, and not by our `id`.
			const { repo, getAll } = mockRepo("externalId");
			getAll.mockResolvedValue({
				data: [
					{ id: "s1", externalId: "8286", name: "A" },
					{ id: "s2", externalId: "5951", name: "B" },
				],
			});

			const { result } = renderHook(() => useEntity(repo), { wrapper: withCompany("cmp_1") });
			await act(async () => {
				await result.current.getList();
			});

			expect(result.current.itemsByNaturalKey.get("5951")).toMatchObject({ id: "s2" });
			expect(result.current.itemsById.get("s2")).toMatchObject({ externalId: "5951" });
		});

		it("without a natural key in the model the map is empty, and not built by a guess", async () => {
			const { repo, getAll } = mockRepo();
			getAll.mockResolvedValue({ data: [{ id: "s1", externalId: "8286", name: "A" }] });

			const { result } = renderHook(() => useEntity(repo), { wrapper: withCompany("cmp_1") });
			await act(async () => {
				await result.current.getList();
			});

			expect(result.current.itemsByNaturalKey.size).toBe(0);
		});

		it("an empty value of the key doesn't get into the map", async () => {
			// A record "under an empty string" can't be found by it anyway, and it would take a place in
			// the map and cover the next one like it.
			const { repo, getAll } = mockRepo("externalId");
			getAll.mockResolvedValue({
				data: [
					{ id: "s1", externalId: "", name: "A" },
					{ id: "s2", externalId: null, name: "B" },
					{ id: "s3", externalId: "770", name: "C" },
				],
			});

			const { result } = renderHook(() => useEntity(repo), { wrapper: withCompany("cmp_1") });
			await act(async () => {
				await result.current.getList();
			});

			expect([...result.current.itemsByNaturalKey.keys()]).toEqual(["770"]);
		});

		it("the parameters come from the screen and go to the repository as they are", async () => {
			const { repo, getAll } = mockRepo();
			const { result } = renderHook(() => useEntity(repo), { wrapper: withCompany("cmp_1") });

			const params = { search: "clean" } as never;
			await act(async () => {
				await result.current.getList(params);
			});

			expect(getAll).toHaveBeenCalledWith({ companyId: "cmp_1" }, params, {
				signal: expect.any(AbortSignal),
			});
		});

		it("getItem reads one record by its id", async () => {
			const { repo, getById } = mockRepo();
			const { result } = renderHook(() => useEntity(repo), { wrapper: withCompany("cmp_1") });

			let returned: unknown;
			await act(async () => {
				returned = await result.current.getItem("s1");
			});

			expect(getById).toHaveBeenCalledWith(
				{ companyId: "cmp_1", entityId: "s1" },
				{ signal: expect.any(AbortSignal) },
			);
			expect(returned).toEqual({ id: "s1", name: "A", price: 10 });
			expect(result.current.item).toEqual({ id: "s1", name: "A", price: 10 });
			expect(result.current.isLoadedItem).toBe(true);
		});

		it("without an owner getList returns null, and doesn't go to the repository", async () => {
			const { repo, getAll } = mockRepo();
			const { result } = renderHook(() => useEntity(repo));

			let returned: unknown = "not called";
			await act(async () => {
				returned = await result.current.getList();
			});

			// The owner isn't known yet: a usual moment, and not an error.
			expect(returned).toBeNull();
			expect(getAll).not.toHaveBeenCalled();
			expect(result.current.error).toBeNull();
		});
	});

	describe("errors and cancelling", () => {
		it("an ApiError that isn't silent goes to error", async () => {
			const { repo, getAll } = mockRepo();
			const boom = new ApiError(TransportErrorCode.NetworkError, "network down");
			getAll.mockRejectedValue(boom);

			const { result } = renderHook(() => useEntity(repo), { wrapper: withCompany("cmp_1") });

			let returned: unknown = "not called";
			await act(async () => {
				returned = await result.current.getList();
			});

			expect(returned).toBeNull();
			expect(result.current.error).toBe(boom);
			expect(result.current.items).toEqual([]);
		});

		it("a cancelled request (isSilent) doesn't get into error", async () => {
			const { repo, getAll } = mockRepo();
			getAll.mockRejectedValue(new ApiError(TransportErrorCode.Aborted, "aborted"));

			const { result } = renderHook(() => useEntity(repo), { wrapper: withCompany("cmp_1") });
			await act(async () => {
				await result.current.getList();
			});

			expect(result.current.error).toBeNull();
		});

		it("a new getList cancels the one before it: the last request wins, and not the last answer", async () => {
			const { repo, getAll } = mockRepo();
			const signals: AbortSignal[] = [];
			getAll.mockImplementation((_ids, _q, opts?: { signal?: AbortSignal }) => {
				if (opts?.signal) signals.push(opts.signal);
				return new Promise(() => {}); // never ends
			});

			const { result } = renderHook(() => useEntity(repo), { wrapper: withCompany("cmp_1") });
			act(() => {
				void result.current.getList();
			});
			act(() => {
				void result.current.getList();
			});

			await waitFor(() => expect(signals).toHaveLength(2));
			expect(signals[0]?.aborted).toBe(true);
			expect(signals[1]?.aborted).toBe(false);
		});

		it("a component that goes away cancels the reading on its way", async () => {
			const { repo, getAll } = mockRepo();
			let captured: AbortSignal | undefined;
			getAll.mockImplementation((_ids, _q, opts?: { signal?: AbortSignal }) => {
				captured = opts?.signal;
				return new Promise(() => {});
			});

			const { result, unmount } = renderHook(() => useEntity(repo), {
				wrapper: withCompany("cmp_1"),
			});
			act(() => {
				void result.current.getList();
			});
			await waitFor(() => expect(captured).toBeDefined());

			unmount();
			expect(captured?.aborted).toBe(true);
		});
	});

	describe("the references of the methods", () => {
		it("stay the same from render to render", () => {
			const { repo } = mockRepo();
			const { result, rerender } = renderHook(() => useEntity(repo), {
				wrapper: withCompany("cmp_1"),
			});
			const first = result.current;

			rerender();

			// Otherwise useEffect(() => { getList() }, [getList]) of a screen would never stop.
			expect(result.current.getList).toBe(first.getList);
			expect(result.current.getItem).toBe(first.getItem);
			expect(result.current.create).toBe(first.create);
			expect(result.current.update).toBe(first.update);
			expect(result.current.remove).toBe(first.remove);
		});

		it("change with the owner: that is the signal to read again", () => {
			const { repo } = mockRepo();
			const { result, rerender } = renderHook(
				({ companyId }) => useEntity(repo, { owner: { companyId } }),
				{
					initialProps: { companyId: "cmp_1" },
				},
			);
			const before = result.current.getList;

			rerender({ companyId: "cmp_2" });

			expect(result.current.getList).not.toBe(before);
		});

		it("a screen as it is written in life doesn't go round: one effect, one reading", async () => {
			const { repo, getAll } = mockRepo();
			const onRender = vi.fn();

			render(<Screen repo={repo} onRender={onRender} />, { wrapper: withCompany("cmp_1") });

			await waitFor(() => expect(getAll).toHaveBeenCalledTimes(1));
			// The circle "an effect, a new state, a new reference, an effect" gets its chance to show.
			await act(async () => {});
			expect(getAll).toHaveBeenCalledTimes(1);
			expect(onRender.mock.calls.length).toBeLessThan(10);
		});
	});

	describe("a change of the address", () => {
		it("clears what was read: the data of one owner don't outlive a change to another", async () => {
			const { repo, getAll, getById } = mockRepo();
			getAll.mockResolvedValue({ data: [{ id: "s1", name: "A" }] });

			const { result, rerender } = renderHook(
				({ companyId }) => useEntity(repo, { owner: { companyId } }),
				{
					initialProps: { companyId: "cmp_1" },
				},
			);
			await act(async () => {
				await result.current.getList();
				await result.current.getItem("s1");
			});
			expect(result.current.items).toHaveLength(1);
			expect(result.current.item).not.toBeNull();

			rerender({ companyId: "cmp_2" });

			expect(result.current.items).toEqual([]);
			expect(result.current.item).toBeNull();
			expect(result.current.isLoadedList).toBe(false);
			expect(result.current.isLoadedItem).toBe(false);
			expect(getById).toHaveBeenCalledTimes(1); // it reads nothing again by itself
		});
	});

	describe("writing: it is the screen that reads again, and not the hook", () => {
		it("after a create the hook reads nothing, even when the list was read before", async () => {
			const { repo, getAll, create } = mockRepo();
			const { result } = renderHook(() => useEntity(repo), { wrapper: withCompany("cmp_1") });

			await act(async () => {
				await result.current.getList({ search: "a" } as never);
			});

			let created: unknown;
			await act(async () => {
				created = await result.current.create(newItem("Cleaning", "100.00"));
			});

			expect(create).toHaveBeenCalledWith({ companyId: "cmp_1" }, newItem("Cleaning", "100.00"));
			// The answer is the value of the operation: the screen learns the id, and decides what to read.
			expect(created).toEqual({ id: "s9", name: "New", price: 1 });
			expect(getAll).toHaveBeenCalledTimes(1);
		});

		it("after an update the hook doesn't read the record again, and doesn't put the answer into the state", async () => {
			const { repo, getAll, getById, update } = mockRepo();
			const { result } = renderHook(() => useEntity(repo), { wrapper: withCompany("cmp_1") });

			await act(async () => {
				await result.current.getList();
				await result.current.getItem("s1");
			});

			await act(async () => {
				await result.current.update("s1", { name: "B" });
			});

			expect(update).toHaveBeenCalledWith({ companyId: "cmp_1", entityId: "s1" }, { name: "B" });
			expect(getAll).toHaveBeenCalledTimes(1);
			expect(getById).toHaveBeenCalledTimes(1);
			// The state holds what was read before, and not what the PATCH gave: the screen reads again.
			expect(result.current.item).toEqual({ id: "s1", name: "A", price: 10 });
		});

		it("a remove of another record leaves the one that was read alone", async () => {
			const { repo } = mockRepo();
			const { result } = renderHook(() => useEntity(repo), { wrapper: withCompany("cmp_1") });

			await act(async () => {
				await result.current.getItem("s1");
			});

			await act(async () => {
				await expect(result.current.remove("s2")).resolves.toBe(true);
			});

			expect(result.current.item).toEqual({ id: "s1", name: "A", price: 10 });
		});

		it("a remove of the record that was read clears it, and doesn't try to read it again", async () => {
			const { repo, getById, del } = mockRepo();
			const { result } = renderHook(() => useEntity(repo), { wrapper: withCompany("cmp_1") });

			await act(async () => {
				await result.current.getItem("s1");
			});

			await act(async () => {
				await expect(result.current.remove("s1")).resolves.toBe(true);
			});

			expect(del).toHaveBeenCalledWith({ companyId: "cmp_1", entityId: "s1" });
			expect(result.current.item).toBeNull();
			expect(getById).toHaveBeenCalledTimes(1); // nobody goes for a 404
		});
	});

	describe("writing: the channel of errors and the flags", () => {
		it("without an owner a writing returns null, and doesn't throw", async () => {
			const { repo } = mockRepo();
			const { result } = renderHook(() => useEntity(repo));

			let promise!: Promise<unknown>;
			expect(() => {
				promise = result.current.create(newItem("x", "1.00"));
			}).not.toThrow();
			await act(async () => {
				await expect(promise).resolves.toBeNull();
			});
			expect(result.current.mutationError?.message).toMatch("is not known here");
		});

		it("a failure of a writing goes to the channel with its operation and its collection", async () => {
			const onError = vi.fn();
			setApiErrorHandler(onError);
			const { repo, del } = mockRepo();
			const boom = new ApiError(ErrorCode.Internal, "boom", 500);
			del.mockRejectedValueOnce(boom);

			const { result } = renderHook(() => useEntity(repo), { wrapper: withCompany("cmp_1") });
			await act(async () => {
				await expect(result.current.remove("s1")).resolves.toBe(false);
			});

			expect(onError).toHaveBeenCalledWith({
				error: boom,
				operation: "delete",
				collection: "services",
			});
		});

		it("an error of validation doesn't go to the channel, and is laid out by its fields", async () => {
			const onError = vi.fn();
			setApiErrorHandler(onError);
			const { repo, create } = mockRepo();
			create.mockRejectedValueOnce(
				new ApiError(ErrorCode.ValidationError, "Invalid", 400, [
					{ field: "name", code: "REQUIRED" },
				]),
			);

			const { result } = renderHook(() => useEntity(repo), { wrapper: withCompany("cmp_1") });
			await act(async () => {
				await result.current.create(newItem("", "1.00"));
			});

			// A snackbar has no use for it: it is addressed to a control.
			expect(onError).not.toHaveBeenCalled();
			expect(result.current.mutationFieldErrors.get("name")).toEqual({
				field: "name",
				code: "REQUIRED",
			});
		});

		it("raises only its own flag: a deletion doesn't switch saving off", async () => {
			const { repo, del } = mockRepo();
			let releaseDelete!: () => void;
			del.mockImplementationOnce(
				() =>
					new Promise((resolve) => {
						releaseDelete = () => resolve({ data: { success: true } });
					}),
			);

			const { result } = renderHook(() => useEntity(repo), { wrapper: withCompany("cmp_1") });
			let pending!: Promise<boolean>;
			act(() => {
				pending = result.current.remove("s1");
			});

			await waitFor(() => expect(result.current.isDeleting).toBe(true));
			expect(result.current.isCreating).toBe(false);
			expect(result.current.isUpdating).toBe(false);
			expect(result.current.isMutating).toBe(true);

			await act(async () => {
				releaseDelete();
				await pending;
			});

			expect(result.current.isDeleting).toBe(false);
			expect(result.current.isMutating).toBe(false);
		});
	});
});
