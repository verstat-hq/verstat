// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { FormSection } from "@verstat/ui";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { Providers, setupTestI18n } from "../test/render.js";
import { EntityFormShell } from "./EntityFormShell.js";
import { Field, FormProvider } from "./Field.js";
import { FormTabPanel } from "./FormTabPanel.js";
import { FormTabs } from "./FormTabs.js";
import type { FormDataPort } from "./form-data-port.js";
import type { FormAttributes, FormSchemaSource } from "./types.js";
import { type EntityFormApi, useEntityForm } from "./use-entity-form.js";

// The window of a form: what all the forms have in common, and no layout has to write.

beforeAll(() => void setupTestI18n());
afterEach(cleanup);

const model = {
	createSchema: z.object({ name: z.string().min(1), phone: z.string().min(5), note: z.string() }),
} satisfies FormSchemaSource;

const attributes: FormAttributes<typeof model> = {
	name: { label: "Name" },
	phone: { label: "Phone" },
	note: { label: "Note" },
};

const record = { name: "Ann", phone: "12345", note: "x" };

interface CustomerFormProps {
	port: FormDataPort;
	entityId?: string;
	onSaved: (saved: unknown) => void;
	onClose: (changed: boolean) => void;
}

function CustomerForm(props: CustomerFormProps) {
	const form = useEntityForm({ model, attributes, ...props });
	return (
		<EntityFormShell form={form} title="Customer">
			<FormTabs
				items={[
					{ id: "main", label: "Main" },
					{ id: "more", label: "More" },
				]}
			>
				<FormTabPanel id="main">
					<Field name="name" />
				</FormTabPanel>
				<FormTabPanel id="more">
					<FormSection title="Rarely needed" collapsible>
						<Field name="phone" />
						<Field name="note" />
					</FormSection>
				</FormTabPanel>
			</FormTabs>
		</EntityFormShell>
	);
}

function open(port: Partial<FormDataPort> = {}, entityId?: string) {
	const onSaved = vi.fn();
	const onClose = vi.fn();
	const submit = vi.fn(port.submit ?? (async () => ({ id: "1" })));

	render(
		<CustomerForm
			port={{ ...port, submit }}
			entityId={entityId}
			onSaved={onSaved}
			onClose={onClose}
		/>,
		{ wrapper: Providers },
	);
	return { onSaved, onClose, submit };
}

/** One of several forms that are saved together. */
function Card({ label, forms }: { label: string; forms: Map<string, EntityFormApi> }) {
	const form = useEntityForm({
		model,
		attributes: { ...attributes, name: { label } },
		port: { submit: async () => ({}) },
	});
	forms.set(label, form);
	return (
		<FormProvider form={form}>
			<Field name="name" />
		</FormProvider>
	);
}

const input = (text: RegExp) => screen.getByLabelText<HTMLInputElement>(text);
const type = (text: RegExp, value: string) => fireEvent.change(input(text), { target: { value } });
/** The window of the question has a cross named "Close" too, so the last one is taken. */
const press = (name: string) =>
	act(async () => {
		const button = screen.getAllByRole("button", { name }).at(-1);
		if (button) fireEvent.click(button);
	});
const openTab = () =>
	screen.getAllByRole("tab").find((tab) => tab.getAttribute("aria-selected") === "true")
		?.textContent;

describe("leaving without saving", () => {
	it("closes at once when there is nothing to lose", async () => {
		const { onClose } = open();
		await press("Cancel");
		expect(onClose).toHaveBeenCalledWith(false);
	});

	it("asks when what was entered would be lost, and leaves the form as it was", async () => {
		const { onClose } = open();
		type(/Name/, "Ann");

		await press("Cancel");
		expect(onClose).not.toHaveBeenCalled();
		expect(screen.getByText("Close without saving?")).toBeDefined();

		await press("Back to the form");
		expect(onClose).not.toHaveBeenCalled();
		expect(input(/Name/).value).toBe("Ann");

		await press("Cancel");
		await press("Close");
		expect(onClose).toHaveBeenCalledWith(false);
	});
});

describe("a saving that failed", () => {
	it("opens the tab with the error every time, opens the section and puts the focus", async () => {
		open();
		type(/Name/, "Ann");
		expect(openTab()).toContain("Main");

		await press("Create");
		expect(openTab()).toContain("More");
		expect(document.activeElement).toBe(input(/Phone/));
		expect(input(/Phone/).closest("details")?.open).toBe(true);

		// Back to the first tab, nothing corrected, and pressed again.
		fireEvent.click(screen.getByRole("tab", { name: /Main/ }));
		expect(openTab()).toContain("Main");
		await press("Create");
		expect(openTab()).toContain("More");
	});

	it("puts the focus into the first field of the screen, not of the last form of several", async () => {
		const forms = new Map<string, EntityFormApi>();
		render(
			<>
				<Card label="First" forms={forms} />
				<Card label="Second" forms={forms} />
			</>,
			{ wrapper: Providers },
		);

		await act(async () => {
			for (const form of forms.values()) void form.submit();
		});
		expect(input(/Second/).getAttribute("aria-invalid")).toBe("true");
		expect(document.activeElement).toBe(input(/First/));
	});

	it("is what opens a tab: an error in a field doesn't, while a person types", () => {
		open();
		fireEvent.click(screen.getByRole("tab", { name: /More/ }));
		type(/Phone/, "1");
		fireEvent.blur(input(/Phone/));
		fireEvent.click(screen.getByRole("tab", { name: /Main/ }));

		type(/Name/, "A");
		expect(openTab()).toContain("Main");
	});

	it("shows the refusal of the server in the window, and keeps what was entered", async () => {
		const silence = vi.spyOn(console, "error").mockImplementation(() => {});
		const { onSaved } = open({
			submit: async () => {
				throw new Error("down");
			},
		});
		type(/Name/, "Ann");
		type(/Phone/, "12345");
		type(/Note/, "x");
		await press("Create");

		expect(screen.getByText("Could not save")).toBeDefined();
		expect(input(/Name/).value).toBe("Ann");
		expect(onSaved).not.toHaveBeenCalled();
		silence.mockRestore();
	});
});

describe("a change", () => {
	it("shows words and a second try in place of the fields of a record it couldn't read", async () => {
		const silence = vi.spyOn(console, "error").mockImplementation(() => {});
		const load = vi.fn().mockRejectedValueOnce(new Error("down")).mockResolvedValue(record);
		open({ load }, "1");

		await waitFor(() => expect(screen.getByText("The record couldn't be loaded")).toBeDefined());
		expect(screen.queryByRole("button", { name: "Save" })).toBeNull();

		await press("Try again");
		await waitFor(() => expect(input(/Name/).value).toBe("Ann"));
		expect(screen.getByRole("button", { name: "Save" })).toBeDefined();
		silence.mockRestore();
	});
});
