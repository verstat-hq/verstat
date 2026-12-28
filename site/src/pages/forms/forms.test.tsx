// @vitest-environment happy-dom
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { formsLocales } from "@verstat/forms";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SERVER_DOCUMENT from "../../../../packages/forms/docs/server.md?raw";
import { consoleErrors, expectClean, openPage, WAIT } from "../../testing/site-pages";
import { customersServer } from "./demo/customers-server";
import { repairsApi } from "./demo/repairs-api";

/** What the pages of forms promise at work: what is sent, what is refused, and where a reader sees it. */

vi.setConfig({ testTimeout: 30_000 });

const { validation } = formsLocales.en;

/** The form that is open, the upper one if there are two. */
const dialog = () => within(screen.getAllByRole("dialog").at(-1) as HTMLElement);

const press = (name: string) =>
	act(async () => fireEvent.click(screen.getByRole("button", { name })));

/** Press a button of the form. "+" of a linked record is named "Create" too, and stands above. */
const pressInForm = (name: string) =>
	act(async () => fireEvent.click(dialog().getAllByRole("button", { name }).at(-1) as HTMLElement));

/** Fill a field in and leave it, as a person does. */
function fill(label: RegExp, value: string): void {
	const input = dialog().getByLabelText(label);
	fireEvent.change(input, { target: { value } });
	fireEvent.blur(input);
}

const devices = () => repairsApi.getState().repairs.map((repair) => repair.device);
const sent = () => repairsApi.getState().sent;
const closed = () => waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), WAIT);

async function openCreate(): Promise<void> {
	await openPage("/forms/form", "en");
	await press("New repair");
	await waitFor(() => dialog().getByLabelText(/^Number/), WAIT);
}

async function openEdit(): Promise<void> {
	await openPage("/forms/form", "en");
	await act(async () =>
		fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[0] as HTMLElement),
	);
	await waitFor(() => {
		const device = dialog().getByLabelText<HTMLInputElement>(/^Device/);
		expect(device.value).toBe("Espresso machine");
	}, WAIT);
}

beforeEach(() => {
	repairsApi.delay = 0;
	customersServer.delay = 0;
	customersServer.log.clear();
	repairsApi.reset();
});

afterEach(() => {
	cleanup();
	consoleErrors.mockClear();
});

describe("a form at work", () => {
	it("sends every field of a new repair that is known, with the defaults of the model", async () => {
		await openCreate();
		fill(/^Number/, "R-2000");
		fill(/^Device/, "Kettle");
		fill(/^Work/, "1,5");
		await pressInForm("Create");

		await closed();
		expect(sent()).toEqual({
			method: "POST",
			id: null,
			body: { number: "R-2000", device: "Kettle", status: "new", hours: 1.5, warranty: false },
		});
		expect(devices()).toContain("Kettle");
		expectClean();
	});

	it("says what is required after 'Create', and sends nothing", async () => {
		await openCreate();
		expect(dialog().queryAllByText(validation.required)).toHaveLength(0);
		await pressInForm("Create");

		expect(dialog().getAllByText(validation.required)).toHaveLength(2);
		expect(document.activeElement).toBe(dialog().getByLabelText(/^Number/));
		expect(sent()).toBeNull();
		expectClean();
	});

	it("tells of the model's own check in the words of the field", async () => {
		await openCreate();
		fill(/^Number/, "1044");
		expect(dialog().getByText("Start the number with R-, such as R-1044")).toBeDefined();
	});

	it("puts a refusal of the server under its field", async () => {
		await openCreate();
		fill(/^Number/, "R-1042");
		fill(/^Device/, "Kettle");
		await pressInForm("Create");

		await waitFor(() => expect(dialog().getByText(validation.inUse)).toBeDefined(), WAIT);
		expect(dialog().queryByRole("alert")).toBeNull();
		expect(devices()).not.toContain("Kettle");
	});

	it("keeps what was entered when the server refuses it all", async () => {
		await openPage("/forms/form", "en");
		await act(async () => fireEvent.click(screen.getByLabelText("The server refuses")));
		await press("New repair");
		await waitFor(() => dialog().getByLabelText(/^Number/), WAIT);
		fill(/^Number/, "R-2001");
		fill(/^Device/, "Toaster");
		await pressInForm("Create");

		await waitFor(() => expect(dialog().getByRole("alert")).toBeDefined(), WAIT);
		expect(dialog().getByLabelText<HTMLInputElement>(/^Device/).value).toBe("Toaster");
		expect(devices()).not.toContain("Toaster");
	});

	it("sends the changed field alone, and nothing when nothing is changed", async () => {
		await openEdit();
		await pressInForm("Save");
		await closed();
		expect(sent()).toBeNull();
		cleanup();

		await openEdit();
		fill(/^Device/, "Coffee machine");
		await pressInForm("Save");
		await closed();
		expect(sent()?.body).toEqual({ device: "Coffee machine" });
		expect(devices()).toContain("Coffee machine");
		expectClean();
	});

	it("asks before what was entered is lost", async () => {
		await openCreate();
		fill(/^Device/, "Kettle");
		await pressInForm("Cancel");

		await waitFor(() => expect(screen.getByText(formsLocales.en.leave.text)).toBeDefined(), WAIT);
		expect(sent()).toBeNull();
	});
});

describe("the select of a linked record", () => {
	it("creates a record, reads the list again and chooses the new one", async () => {
		await openPage("/forms/selects", "en");
		await waitFor(() => expect(customersServer.log.read()).toHaveLength(1), WAIT);
		const field = screen.getByLabelText(/^Customer/).closest("div");
		expect(field).not.toBeNull();
		await press("Create");
		await waitFor(() => dialog().getByLabelText(/^Name/), WAIT);
		fill(/^Name/, "Petro Bondar");
		await pressInForm("Create");

		await closed();
		// The window goes away while the list is still being read again.
		await waitFor(
			() => expect(screen.getAllByText("Petro Bondar").length).toBeGreaterThan(0),
			WAIT,
		);
		expect(customersServer.log.read()).toEqual([
			"GET /api/customers → 200",
			"POST /api/customers → 200",
			"GET /api/customers → 200",
		]);
		expectClean();
	});
});

describe("a control for each type", () => {
	it("draws one for every field, and sends what was filled in", async () => {
		await openPage("/forms/fields", "en");
		const main = within(document.querySelector("main") as HTMLElement);
		for (const label of [
			"Name",
			"Seats",
			"Price",
			"Duration",
			"Day",
			"Starts at",
			"Phone",
			"Color",
		]) {
			expect(main.getAllByLabelText(new RegExp(`^${label}`)).length, label).toBeGreaterThan(0);
		}
		await press("Send");
		expect(main.getAllByText(validation.required)).toHaveLength(3);
		expect(main.getByText(validation.requiredChoice)).toBeDefined();
		expect(main.getByText("Nothing yet")).toBeDefined();
		expectClean();
	});
});

describe("the values of a record", () => {
	it("show a repair by its model, with the title of its customer, and change with it", async () => {
		await openPage("/forms/values", "en");
		const main = within(document.querySelector("main") as HTMLElement);
		await waitFor(() => expect(main.getByText("Corner Café")).toBeDefined(), WAIT);
		for (const text of ["R-1042", "In progress", "3 h", "No"]) {
			expect(main.getByText(text), text).toBeDefined();
		}

		await press("Edit the repair");
		await waitFor(
			() => expect(dialog().getByLabelText<HTMLInputElement>(/^Work/).value).toBe("3"),
			WAIT,
		);
		fill(/^Work/, "");
		await pressInForm("Save");
		await closed();
		expect(sent()?.body).toEqual({ hours: null });
		expect(main.getByText("—")).toBeDefined();
		expectClean();
	});
});

describe("the sample of a refusal", () => {
	it("is that of the document of the package", () => {
		expect(SERVER_DOCUMENT).toContain(
			'throw new ApiError(ErrorCode.ValidationError, "number is taken", 409, [',
		);
	});
});
