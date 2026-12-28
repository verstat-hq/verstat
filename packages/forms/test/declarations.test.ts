import type { InferEntity, UseEntityResult } from "@verstat/api-client";
import { defineModel, SyncKind } from "@verstat/contract";
import {
	ControlKind,
	type EntityAttributes,
	type EntityFormApi,
	type EntitySelectProps,
	type EntitySelectRegistry,
	type FieldControl,
	type FormAttributes,
	type FormDataPort,
	type FormSchemaSource,
	type FormValues,
	type UseEntityFormOptions,
	type UsePortFormOptions,
	useEntityForm,
} from "@verstat/forms";
import { DatePicker, TimePicker } from "@verstat/ui";
import { zIsoDateTime, zPrice } from "@verstat/values";
import type { ComponentType } from "react";
import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";

// The types as a project gets them: from the built package, by its own name, and not from the
// sources. The two can differ: the compiler unrolls an inferred type into the declarations.

const orderModel = defineModel({
	name: "orders",
	fields: { number: z.string().min(1), price: zPrice, isPaid: z.boolean().default(false) },
	managed: { paidAt: zIsoDateTime.nullish() },
	sync: { kind: SyncKind.Catalog },
	softDelete: false,
});
type Order = InferEntity<typeof orderModel>;

const operation = {
	createSchema: z.object({ amount: zPrice, note: z.string().nullish() }),
} satisfies FormSchemaSource;

const CustomerSelect: ComponentType<EntitySelectProps<{ status: string }>> = () => null;

describe("the declarations of the built package", () => {
	it("ask for an attribute of every field of a model, and of no other", () => {
		const attributes: EntityAttributes<typeof orderModel> = {
			number: { label: "Number" },
			price: { label: "Price" },
			isPaid: { label: "Paid" },
		};
		expect(Object.keys(attributes)).toHaveLength(3);
		expectTypeOf<keyof typeof attributes>().toEqualTypeOf<"number" | "price" | "isPaid">();

		// @ts-expect-error — `isPaid` was forgotten
		const forgotten: EntityAttributes<typeof orderModel> = {
			number: { label: "Number" },
			price: { label: "Price" },
		};
		const managed: EntityAttributes<typeof orderModel> = {
			...attributes,
			// @ts-expect-error — a managed field isn't changed by a form
			paidAt: { label: "Paid at" },
		};
		expect([forgotten, managed]).toHaveLength(2);
	});

	it("ask the same of a schema without a model", () => {
		expectTypeOf<keyof FormAttributes<typeof operation>>().toEqualTypeOf<"amount" | "note">();
	});

	it("give onSaved the record of the model, or what the port returns", () => {
		expectTypeOf<UseEntityFormOptions<typeof orderModel>["onSaved"]>().toEqualTypeOf<
			((saved: Order) => void) | undefined
		>();

		const receipt: FormDataPort<{ receiptId: string }> = {
			submit: async () => ({ receiptId: "r-1" }),
		};
		const mount = () =>
			useEntityForm({
				model: operation,
				attributes: { amount: { label: "Amount" }, note: { label: "Note" } },
				port: receipt,
				onSaved: (saved) => expectTypeOf(saved).toEqualTypeOf<{ receiptId: string }>(),
			});
		expectTypeOf(mount).returns.toEqualTypeOf<EntityFormApi>();
	});

	it("take one way to the data, and not two", () => {
		type Both = {
			model: typeof orderModel;
			attributes: EntityAttributes<typeof orderModel>;
			entity: UseEntityResult<typeof orderModel>;
			port: FormDataPort<Order>;
		};
		expectTypeOf<Both>().not.toExtend<UseEntityFormOptions<typeof orderModel>>();
		expectTypeOf<Both>().not.toExtend<UsePortFormOptions<typeof orderModel, Order>>();
	});

	it("take a control of the kit as a control of a field", () => {
		expectTypeOf<typeof TimePicker>().toExtend<FieldControl>();
		expectTypeOf<typeof DatePicker>().toExtend<FieldControl>();
		expect([TimePicker, DatePicker]).toHaveLength(2);
	});

	it("take a select with a query of its own into the registry", () => {
		const selects: EntitySelectRegistry = { customers: CustomerSelect };
		expect(selects.customers).toBe(CustomerSelect);
	});

	it("give the values of a form as unknown: a form isn't the place to trust them", () => {
		expectTypeOf<FormValues[string]>().toEqualTypeOf<unknown>();
		expect(ControlKind.Textarea).toBe("textarea");
	});
});
