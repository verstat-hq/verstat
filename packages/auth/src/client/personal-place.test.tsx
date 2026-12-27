// @vitest-environment happy-dom

import { act, renderHook } from "@testing-library/react";
import { type ApiClient, ApiModule, BaseRepository, useEntity } from "@verstat/api-client";
import { catalogFixture } from "@verstat/contract/testing";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { type PersonalOwner, personalPlace } from "./personal-place.js";
import { SessionContext, type SessionContextValue } from "./session-context.js";
import type { SessionUser } from "./session-port.js";

/** The data of the person who has signed in. No other owner is named, by a context or an address. */

class ItemsRepository extends BaseRepository<typeof catalogFixture, PersonalOwner> {}

function stand() {
	const get = vi.fn().mockResolvedValue({ data: [{ id: "i1", name: "A" }] });
	const patch = vi.fn().mockResolvedValue({ data: { id: "i1", name: "B" } });
	const client = { get, patch } as unknown as ApiClient;
	return {
		get,
		patch,
		repo: new ItemsRepository(new ApiModule(catalogFixture, personalPlace, client)),
	};
}

function withUser(current: { id: string | null }) {
	return ({ children }: { children: ReactNode }) => (
		<SessionContext.Provider
			value={{ user: current.id ? { id: current.id } : null } as SessionContextValue<SessionUser>}
		>
			{children}
		</SessionContext.Provider>
	);
}

describe("personalPlace", () => {
	it("reads and writes at an address that names nobody", async () => {
		const { repo, get, patch } = stand();
		const { result } = renderHook(() => useEntity(repo), { wrapper: withUser({ id: "olena" }) });

		await act(async () => {
			await result.current.getList();
			await result.current.update("i1", { name: "B" });
		});

		expect(get.mock.calls[0]?.[0]).toBe("/api/catalogItems");
		expect(patch.mock.calls[0]?.[0]).toBe("/api/catalogItems/i1");
	});

	it("no requests until a person has signed in; another person, and what was read is cleared", async () => {
		const { repo, get } = stand();
		const current: { id: string | null } = { id: null };
		const { result, rerender } = renderHook(() => useEntity(repo), { wrapper: withUser(current) });

		await act(async () => {
			expect(await result.current.getList()).toBeNull();
		});
		expect(get).not.toHaveBeenCalled();

		current.id = "olena";
		rerender();
		await act(async () => {
			await result.current.getList();
		});
		expect(result.current.items).toHaveLength(1);
		const before = result.current.getList;

		current.id = "petro";
		rerender();
		expect(result.current.items).toHaveLength(0);
		expect(result.current.isLoadedList).toBe(false);
		expect(result.current.getList).not.toBe(before);
	});

	it("the compiler doesn't let another kind of owner be given in place of a person", () => {
		const { repo } = stand();
		// @ts-expect-error — a company in place of a user
		void (() => repo.getAll({ companyId: "cmp_1" }));
		expect(repo.place).toBe(personalPlace);
	});
});
