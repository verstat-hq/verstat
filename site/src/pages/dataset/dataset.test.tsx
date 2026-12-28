// @vitest-environment happy-dom
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { consoleErrors, expectClean, openPage, WAIT } from "../../testing/site-pages";
import { workshopServer } from "./demo/workshop-server";

/** What the pages about records promise at work: what is read, and what a choice leaves of it. */

vi.setConfig({ testTimeout: 30_000 });

const main = () => within(document.querySelector("main") as HTMLElement);
const press = (name: string | RegExp) =>
	act(async () => fireEvent.click(screen.getByRole("button", { name })));
const read = () => workshopServer.getState();
/** How many repairs came with the last reading. */
const returned = () => read().last?.returned ?? 0;

beforeEach(() => {
	workshopServer.reset();
	workshopServer.set({ delay: 0 });
	// the table draws the rows that fit into its height
	vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(600);
});

afterEach(() => {
	cleanup();
	consoleErrors.mockClear();
});

describe("the projection", () => {
	it("shows a record as it came, and beside it the item with names in place of identifiers", async () => {
		await openPage("/dataset/projection", "en");
		await waitFor(() => expect(main().getByText("What came from the server")).toBeDefined(), WAIT);
		const [record, item] = Array.from(document.querySelectorAll("main pre"))
			.slice(0, 2)
			.map((block) => JSON.parse(block.textContent ?? ""));

		expect(item.id).toBe(record.id);
		expect(record).not.toHaveProperty("customer");
		expect(item).not.toHaveProperty("customerId");
		expect(item.workers).toHaveLength(
			new Set(record.jobs.map((job: { workerId: string }) => job.workerId)).size,
		);
		expect(item.price).toBe(
			record.jobs.reduce((sum: number, job: { price: string }) => sum + Number(job.price), 0),
		);
		expectClean();
	});
});

describe("the filters of what is read", () => {
	it("reads nothing before 'Apply', and then all the changes by one request", async () => {
		await openPage("/dataset/global-filters", "en");
		await waitFor(() => expect(returned()).toBeGreaterThan(0), WAIT);
		const [reads, all] = [read().reads, returned()];
		expect(Object.keys(read().last?.query as object).sort()).toEqual(
			expect.arrayContaining(["dateFrom", "dateTo"]),
		);

		fireEvent.change(main().getByRole("textbox", { name: "Search on the server" }), {
			target: { value: "kettle" },
		});
		expect(read().reads).toBe(reads);
		await press("Apply changes: 1");
		await waitFor(() => expect(read().reads).toBe(reads + 1), WAIT);

		expect(read().last?.query).toMatchObject({ search: "kettle" });
		expect(returned()).toBeGreaterThan(0);
		expect(returned()).toBeLessThan(all);
		expect(window.location.search).toContain("repairSearch.q=");
		expectClean();
	});
});

describe("the filters over what was read", () => {
	it("leave as many records as the number beside the option says, with no request", async () => {
		await openPage("/dataset/local-filters", "en");
		await waitFor(() => expect(main().getByText(/^Total: /)).toBeDefined(), WAIT);
		const { reads } = read();

		await press("Filter");
		await act(async () => fireEvent.click(screen.getByRole("button", { name: "Workers" })));
		const options = await waitFor(() => screen.getAllByRole("checkbox"), WAIT);
		const texts = options.map((option) => option.closest("label")?.textContent ?? "");
		expect(texts.at(-1)).toMatch(/^Nobody yet/);
		const count = Number(/(\d+)$/.exec(texts[0] ?? "")?.[1]);
		expect(count).toBeGreaterThan(0);
		await act(async () => fireEvent.click(options[0] as HTMLElement));

		expect(main().getByText(`Showing ${count} of ${returned()}`)).toBeDefined();
		expect(read().reads).toBe(reads);
		expectClean();
	});
});

describe("the sorting, the groups and the totals", () => {
	it("adds the groups by the workers up to the total of everything", async () => {
		await openPage("/dataset/ordering", "en");
		const total = await waitFor(() => main().getByText(/^\d+ repairs for /), WAIT);
		const amountOf = (text: string) =>
			Number(/([\d,]+\.\d\d)/.exec(text)?.[1]?.replaceAll(",", ""));
		const before = total.textContent ?? "";

		await press("Table settings");
		await press("Add level");
		await act(async () =>
			fireEvent.click(screen.getByText("Workers", { selector: "[role=dialog] *" })),
		);
		const headers = await waitFor(() => {
			const found = main().getAllByText(/ · \d+ · /);
			expect(found.length).toBeGreaterThan(5);
			return found.map((header) => header.textContent ?? "");
		}, WAIT);

		expect(total.textContent).toBe(before);
		expect(headers.reduce((sum, header) => sum + amountOf(header), 0)).toBeCloseTo(
			amountOf(before),
		);
		expectClean();
	});
});
