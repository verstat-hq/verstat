// @vitest-environment happy-dom
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { collectionLocales } from "@verstat/collection";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { consoleErrors, expectClean, openPage, WAIT } from "../../testing/site-pages";
import { workshopServer } from "../dataset/demo/workshop-server";

/** The live collection: what a reader is told to try on its page and on the one beside it. */

vi.setConfig({ testTimeout: 30_000 });

const words = collectionLocales.en;
const main = () => within(document.querySelector("main") as HTMLElement);
const press = (name: string | RegExp) =>
	act(async () => fireEvent.click(screen.getByRole("button", { name })));
const read = () => workshopServer.getState();
const choose = (size: string) =>
	act(async () => fireEvent.click(main().getByRole("radio", { name: size })));

const total = () => `Total: ${(read().last?.returned ?? 0).toLocaleString("en")}`;
const shown = () => waitFor(() => expect(main().getByText(total())).toBeDefined(), WAIT);

async function open(width?: number): Promise<void> {
	await openPage("/collection/live", "en", width);
	await waitFor(() => expect(read().reads).toBeGreaterThan(0), WAIT);
	await shown();
}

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

describe("the live collection", () => {
	it("reads the records of another workshop when it is chosen", async () => {
		await open();
		const { reads } = read();
		await choose("20,000");

		await waitFor(() => expect(read().reads).toBe(reads + 1), WAIT);
		await shown();
		expect(read().last?.returned).toBeGreaterThan(1_000);
		expectClean();
	});

	it("says of the empty workshop that there is nothing by the period", async () => {
		await open();
		await choose("0");

		await waitFor(() => expect(main().getByText(words.nothingLoaded)).toBeDefined(), WAIT);
		expectClean();
	});

	it("keeps the records when they can't be read again, and reads them by 'Try again'", async () => {
		await open();
		const count = total();
		await act(async () => fireEvent.click(main().getByLabelText("No answer")));
		await choose("20,000");
		await waitFor(() => expect(main().getByText("Couldn't load the data")).toBeDefined(), WAIT);
		await act(async () => fireEvent.click(main().getByLabelText("No answer")));
		await press("Try again");

		await waitFor(() => expect(total()).not.toBe(count), WAIT);
		await shown();
		expectClean();
	});

	it("opens a repair by its row, and keeps it in the address", async () => {
		await open();
		await act(async () => fireEvent.click(main().getAllByText(/^R-\d+$/)[0] as HTMLElement));

		const preview = await waitFor(() => screen.getByRole("dialog"), WAIT);
		await waitFor(() => expect(within(preview).getByText(/^R-\d+ · /)).toBeDefined(), WAIT);
		expect(window.location.search).toContain("repairs.preview=");
		expectClean();
	});

	it("is a list of cards on a phone, with the server folded", async () => {
		await open(390);

		expect(main().queryByRole("columnheader")).toBeNull();
		expect(main().queryByLabelText("No answer")).toBeNull();
		await press("Show");
		expect(main().getByLabelText("No answer")).toBeDefined();
		expectClean();
	});
});
