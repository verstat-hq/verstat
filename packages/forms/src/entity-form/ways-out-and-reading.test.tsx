// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
	ConfirmProvider,
	detectEnvironmentState,
	EnvironmentContext,
	type LayoutMode,
	Select,
} from "@verstat/ui";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import type { EntitySelectProps } from "../entity-select/index.js";
import { setupTestI18n } from "../test/render.js";
import { EntityFormShell } from "./EntityFormShell.js";
import { FormsProvider } from "./entity-selects.js";
import { Field } from "./Field.js";
import type { FormDataPort } from "./form-data-port.js";
import type { FormAttributes, FormSchemaSource } from "./types.js";
import { useEntityForm } from "./use-entity-form.js";

// The ways out of a form, and what stands in it while its record is read.

beforeAll(() => void setupTestI18n());
afterEach(cleanup);

const model = {
	createSchema: z.object({
		number: z.string().min(1),
		customerId: z.string().nullable(),
		problem: z.string().max(200),
		warranty: z.boolean(),
	}),
} satisfies FormSchemaSource;

const attributes: FormAttributes<typeof model> = {
	number: { label: "Number" },
	customerId: { label: "Customer", source: { kind: "entity", collection: "customers" } },
	problem: { label: "Problem", helperText: "In the customer's words" },
	warranty: { label: "Warranty" },
};

const record = { number: "R-1042", customerId: "c1", problem: "Leaks", warranty: true };

const readCustomers = vi.fn();
function CustomerSelect({ creatable: _creatable, ...props }: EntitySelectProps) {
	readCustomers();
	return (
		<Select
			{...props}
			items={[{ id: "c1", name: "Corner Cafe" }]}
			itemValue="id"
			itemLabel="name"
		/>
	);
}

function RepairForm(props: { port: FormDataPort; entityId?: string; onClose: () => void }) {
	const form = useEntityForm({ model, attributes, onSaved: () => {}, ...props });
	return (
		<EntityFormShell form={form} title="Repair">
			<Field name="number" />
			<Field name="customerId" />
			<Field name="problem" />
			<Field name="warranty" />
		</EntityFormShell>
	);
}

function open(
	port: Partial<FormDataPort> = {},
	entityId?: string,
	layoutMode: LayoutMode = "desktop",
) {
	const onClose = vi.fn();
	render(
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode }}>
			<ConfirmProvider>
				<FormsProvider selects={{ customers: CustomerSelect }}>
					<RepairForm
						port={{ submit: async () => ({ id: "1" }), ...port }}
						entityId={entityId}
						onClose={onClose}
					/>
				</FormsProvider>
			</ConfirmProvider>
		</EnvironmentContext.Provider>,
	);
	return onClose;
}

/** A record that comes when it is told to. */
function held() {
	let give: (value: typeof record) => void = () => {};
	const load = () => new Promise<typeof record>((resolve) => (give = resolve));
	return { load, come: () => act(async () => give(record)) };
}

const form = () => screen.getByRole("dialog", { name: "Repair" });
const number = () => screen.getByRole<HTMLInputElement>("textbox", { name: /Number/ });
const questions = () => screen.queryAllByText("Close without saving?");
const pressEscape = () =>
	act(async () => {
		fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
	});
const pressOutside = () =>
	act(async () => {
		// Radix hears of a press outside of a window a moment after the window has opened.
		await new Promise((resolve) => setTimeout(resolve, 1));
		fireEvent.pointerDown(document.body);
		fireEvent.click(document.body);
	});

describe("the ways out of a form", () => {
	it.each([
		["Esc", pressEscape],
		["a press outside", pressOutside],
	])(
		"%s closes a form with nothing to lose, and asks of one with something entered",
		async (_name, leave) => {
			const onClose = open();
			await leave();
			expect(onClose).toHaveBeenCalledWith(false);
			cleanup();

			const kept = open();
			fireEvent.change(number(), { target: { value: "R-1" } });
			await leave();
			expect(kept).not.toHaveBeenCalled();
			expect(questions()).toHaveLength(1);

			await act(async () =>
				fireEvent.click(screen.getByRole("button", { name: "Back to the form" })),
			);
			expect(kept).not.toHaveBeenCalled();
			expect(number().value).toBe("R-1");
		},
	);

	it.each([
		["Esc", pressEscape],
		["a press outside", pressOutside],
	])("%s closes an open list first, and leaves the form as it is", async (_name, leave) => {
		const onClose = open();
		const select = screen.getByRole("combobox", { name: /Customer/ });
		await act(async () => fireEvent.click(select));
		expect(select.getAttribute("aria-expanded")).toBe("true");

		await leave();
		expect(select.getAttribute("aria-expanded")).toBe("false");
		expect(onClose).not.toHaveBeenCalled();

		await leave();
		expect(onClose).toHaveBeenCalledOnce();
	});

	it("asks once, however often a person tries to leave", async () => {
		open();
		fireEvent.change(number(), { target: { value: "R-1" } });
		const cancel = screen.getByRole("button", { name: "Cancel" });
		await act(async () => {
			fireEvent.click(cancel);
			fireEvent.click(cancel);
		});
		expect(questions()).toHaveLength(1);
	});

	it("are closed while the form is sent: what is sent can't be called back", async () => {
		const submit = vi.fn(() => new Promise(() => {}));
		const onClose = open({ submit });
		fireEvent.change(number(), { target: { value: "R-1" } });
		fireEvent.change(screen.getByRole("textbox", { name: /Problem/ }), {
			target: { value: "Leaks" },
		});
		fireEvent.click(screen.getByRole("switch"));
		await act(async () => fireEvent.click(screen.getByRole("button", { name: "Create" })));
		expect(submit).toHaveBeenCalledOnce();
		await pressEscape();
		expect(questions()).toHaveLength(0);
		expect(onClose).not.toHaveBeenCalled();
	});

	it("have no cross among them: Cancel is in sight", () => {
		open();
		expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
	});
});

describe("a record that is being read", () => {
	it("has a skeleton in place of every field, under its label, and says once that it is read", async () => {
		const { load, come } = held();
		open({ load }, "1");

		for (const label of ["Number", "Customer", "Problem", "Warranty"]) {
			expect(screen.getAllByText(label).length).toBeGreaterThan(0);
		}
		expect(form().querySelectorAll("[data-skeleton]")).toHaveLength(4);
		// An empty field would look as an empty record, and could be typed into.
		expect(screen.queryByRole("textbox", { name: /Number/ })).toBeNull();
		expect(screen.queryByRole("switch")).toBeNull();
		const said = () =>
			screen
				.getAllByRole("status")
				.map((status) => status.textContent)
				.filter(Boolean);
		expect(said()).toEqual(["Loading..."]);

		await come();
		expect(form().querySelectorAll("[data-skeleton]")).toHaveLength(0);
		expect(number().value).toBe("R-1042");
		expect(said()).toEqual([]);
	});

	it("lets a select of records read its list at the same time, out of sight", async () => {
		readCustomers.mockClear();
		const { load, come } = held();
		open({ load }, "1");
		expect(readCustomers).toHaveBeenCalled();
		const select = form().querySelector('[role="combobox"]');
		expect(select?.closest(".hidden")).toBeTruthy();

		await come();
		expect(form().querySelector('[role="combobox"]')).toBe(select);
		expect(select?.closest(".hidden")).toBeNull();
	});

	it("gives the focus to the first field when it comes, and not to Cancel, where Enter closes", async () => {
		const { load, come } = held();
		open({ load }, "1");
		await waitFor(() => expect(form().contains(document.activeElement)).toBe(true));
		await come();
		expect(document.activeElement).toBe(number());
	});

	it("doesn't take the focus on a phone, where it would raise the keyboard", async () => {
		const { load, come } = held();
		open({ load }, "1", "mobile");
		await come();
		expect(number().value).toBe("R-1042");
		expect(document.activeElement).not.toBe(number());
	});
});
