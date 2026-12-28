// @vitest-environment happy-dom
import { cleanup, render } from "@testing-library/react";
import { defineModel, SyncKind } from "@verstat/contract";
import { AppLanguage } from "@verstat/i18n";
import { Badge } from "@verstat/ui";
import { Ban, Tag } from "@verstat/ui/icons";
import * as values from "@verstat/values";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { Providers, setupTestI18n } from "../test/render.js";
import { EMPTY_MARK, Value, ValueList, ValueProvider } from "./index.js";

// Showing a value: "no" is an answer, and an empty one is the lack of it; a link gets its title from
// the screen.

const i18n = setupTestI18n();
beforeEach(async () => {
	await i18n.changeLanguage(AppLanguage.En);
});
afterEach(cleanup);

const model = defineModel({
	name: "orders",
	fields: {
		isPaid: z.boolean().nullish(),
		weight: z.number().nullish(),
		customerId: z.uuid().nullish(),
		slot: z.string().nullish(),
		phone: values.zPhoneNumber.nullish(),
		status: z.enum(["late", "marked"]).nullish(),
	},
	sync: { kind: SyncKind.Catalog },
	softDelete: false,
});

const attributes = {
	isPaid: { label: "Paid" },
	weight: { label: "Weight", measure: "kg" },
	customerId: { label: "Customer", source: { kind: "entity" as const, collection: "customers" } },
	slot: { label: "Time", control: () => null },
	phone: { label: "Phone" },
	status: {
		label: "Status",
		source: {
			kind: "enum" as const,
			options: [
				{ value: "late", title: "Late", icon: Ban, tone: "error" as const },
				{ value: "marked", title: "Marked", icon: Tag, color: "text-chart-1" },
			],
		},
	},
};

function shown(entity: Record<string, unknown>, children: React.ReactNode): (string | null)[] {
	const { container } = render(
		<ValueProvider model={model} attributes={attributes} entity={entity}>
			<ValueList>{children}</ValueList>
		</ValueProvider>,
		{ wrapper: Providers },
	);
	return [...container.querySelectorAll("dt, dd")].map((cell) => cell.textContent);
}

describe("Value", () => {
	it("shows 'No' as an answer, and a dash where there is none", () => {
		expect(shown({ isPaid: false }, <Value name="isPaid" />)).toEqual(["Paid", "No"]);
		cleanup();
		expect(shown({ isPaid: true }, <Value name="isPaid" />)).toEqual(["Paid", "Yes"]);
		cleanup();
		expect(shown({ isPaid: null }, <Value name="isPaid" />)).toEqual(["Paid", "—"]);
	});

	it("shows a number as the language writes it, with its unit", async () => {
		expect(shown({ weight: 10.4 }, <Value name="weight" />)).toEqual(["Weight", "10.4 kg"]);
		cleanup();
		await i18n.changeLanguage(AppLanguage.Uk);
		expect(shown({ weight: 10.4 }, <Value name="weight" />)).toEqual(["Weight", "10,4 kg"]);
	});

	it("shows a link by the title the screen gives, and a dash until there is one", () => {
		const entity = { customerId: "c-1" };
		expect(shown(entity, <Value name="customerId">Ann</Value>)).toEqual(["Customer", "Ann"]);
		cleanup();
		expect(shown(entity, <Value name="customerId">{undefined}</Value>)).toEqual(["Customer", "—"]);
	});

	it("throws for a link without a title, and doesn't show a raw uuid", () => {
		const silence = vi.spyOn(console, "error").mockImplementation(() => {});
		expect(() => shown({ customerId: "c-1" }, <Value name="customerId" />)).toThrow(
			/customerId.*title/s,
		);
		silence.mockRestore();
	});

	it("shows the value of a control of the project's own as a text, when it is one", () => {
		expect(shown({ slot: "15:30" }, <Value name="slot" />)).toEqual(["Time", "15:30"]);
	});

	it.each([
		["+380501234567", "+380 50 123 4567"],
		// Not in E.164: nobody knows its country, so it stays as it is.
		["050 123-45-67", "050 123-45-67"],
	])("shows the phone %s as %s, and calls the one that is stored", (phone, text) => {
		expect(shown({ phone }, <Value name="phone" />)).toEqual(["Phone", text]);
		expect(document.querySelector("a")?.getAttribute("href")).toBe(`tel:${phone}`);
	});

	it("shows a status as a badge with the tone or the color of its option", () => {
		const badge = (node: React.ReactNode) => {
			const { container } = render(node, { wrapper: Providers });
			const html = container.innerHTML;
			cleanup();
			return html;
		};
		const value = (status: string) =>
			badge(
				<ValueProvider model={model} attributes={attributes} entity={{ status }}>
					<Value name="status" />
				</ValueProvider>,
			);

		expect(value("late")).toContain(badge(<Badge label="Late" icon={Ban} tone="error" />));
		expect(value("marked")).toContain(
			badge(<Badge label="Marked" icon={Tag} color="text-chart-1" />),
		);
	});

	it("takes the dash of @verstat/values, the one for the whole product", () => {
		expect(EMPTY_MARK).toBe(values.EMPTY_MARK);
	});
});
