import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { InferEntity } from "@verstat/api-client";
import { defineModel, SyncKind } from "@verstat/contract";
import {
	anyOfFilter,
	booleanField,
	byId,
	byKey,
	dateField,
	defineFields,
	defineGlobalFilters,
	defineProjection,
	type EntityFilterSelectRegistry,
	type EntityPreviewRegistry,
	type EnumValueLabels,
	entityFilter,
	enumField,
	type FieldLabels,
	type GroupRange,
	type LoadValues,
	LocalFilterControl,
	numberField,
	type PeriodRange,
	periodFilter,
	referenceField,
	type SortableField,
	textField,
	textFilter,
	type UseProjectionInput,
	useProjection,
} from "@verstat/dataset";
import { useReactRouterAddress } from "@verstat/dataset/react-router";
import { bookListFields, bookListProjection } from "@verstat/dataset/testing";
import type { EnumOptions, RowGroup } from "@verstat/ui";
import { SemanticPeriod, zIsoDateTime, zPrice } from "@verstat/values";
import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";

// The types as a project gets them: from the built package, by its own name, and not from the
// sources. The two can differ: the compiler unrolls an inferred type into the declarations.

const customerModel = defineModel({
	name: "customers",
	fields: { name: z.string().min(1), phone: z.string() },
	sync: { kind: SyncKind.Catalog },
});
const paymentModel = defineModel({
	name: "payments",
	fields: { orderId: z.string(), amount: zPrice },
	sync: { kind: SyncKind.Catalog },
});
const orderModel = defineModel({
	name: "orders",
	fields: {
		number: z.string().min(1),
		status: z.enum(["new", "done"]),
		partsCount: z.number(),
		price: zPrice,
		acceptedAt: zIsoDateTime,
		isPaid: z.boolean(),
		customerId: z.string(),
	},
	sync: { kind: SyncKind.Catalog },
});

const orderProjection = defineProjection(orderModel, {
	customers: byId(customerModel),
	payments: byKey(paymentModel, "orderId"),
})({
	from: ["number", "status", "partsCount", "price", "acceptedAt", "isPaid"],
	derived: {
		customer: { compute: (order, { customers }) => customers.get(order.customerId) ?? null },
		paymentsCount: { compute: (order, { payments }) => payments.get(order.id)?.length ?? 0 },
	},
});

const orderFields = defineFields(orderProjection, {
	number: textField({ search: true }),
	customer: referenceField({ key: "id", label: "name", search: ["phone"], sort: true }),
	status: enumField({
		values: ["new", "done"],
		filter: anyOfFilter({ control: LocalFilterControl.Select }),
	}),
	partsCount: numberField({ total: "sum" }),
	acceptedAt: dateField({ sort: true }),
});

describe("the declarations of the built package: a projection", () => {
	it("gives an item its fields, those of the model and those derived", () => {
		const use = (input: UseProjectionInput<typeof orderProjection.lookups>) =>
			useProjection(orderProjection, input, orderFields);
		type Item = ReturnType<typeof use>["items"][number];

		expectTypeOf<Item["id"]>().toEqualTypeOf<string>();
		expectTypeOf<Item["partsCount"]>().toEqualTypeOf<number>();
		expectTypeOf<Item["paymentsCount"]>().toEqualTypeOf<number>();
		expectTypeOf<Item["customer"]>().toEqualTypeOf<InferEntity<typeof customerModel> | null>();
	});

	it("checks the names of the lookups by their models", () => {
		// @ts-expect-error — a payment has no field `order`
		expect(byKey(paymentModel, "order").strategy).toBe("byKey");
	});
});

describe("the declarations of the built package: the fields", () => {
	it("take only the factory that suits the value", () => {
		expect(() =>
			defineFields(orderProjection, {
				// @ts-expect-error — a number isn't a text
				partsCount: textField(),
				// @ts-expect-error — money is a string, and has no factory of a number
				price: numberField(),
				// @ts-expect-error — a customer has no field `title`
				customer: referenceField({ key: "id", label: "title" }),
			}),
		).not.toThrow();
		// @ts-expect-error — an item has no field `color`
		expect(() => defineFields(orderProjection, { color: textField() })).toThrow(/color/);
	});

	it("have no option where the value can't do a thing", () => {
		// @ts-expect-error — a text has no type of filter
		expect(textField({ filter: true }).filter).toBeNull();
		// @ts-expect-error — a number isn't grouped
		expect(numberField({ group: true }).group).toBe(false);
		// @ts-expect-error — yes or no has no order
		expect(booleanField({ sort: true }).sort).toBe(false);
	});

	it("ask for a label of every field and of every value, and know which ones sort", () => {
		expectTypeOf<keyof FieldLabels<typeof orderFields>>().toEqualTypeOf<
			"number" | "customer" | "status" | "partsCount" | "acceptedAt"
		>();
		expectTypeOf<SortableField<typeof orderFields>>().toEqualTypeOf<"customer" | "acceptedAt">();
	});

	it("take the labels of an enumeration by the value, every one of them, or the options of the kit", () => {
		type StatusLabels = EnumValueLabels<typeof orderFields>["status"];
		expectTypeOf<{ new: { label: string }; done: { label: string } }>().toExtend<StatusLabels>();
		expectTypeOf<{ new: { label: string } }>().not.toExtend<StatusLabels>();
		expectTypeOf<EnumOptions<"new" | "done">>().toExtend<StatusLabels>();
		// A dictionary of another enumeration.
		expectTypeOf<EnumOptions<"red">>().not.toExtend<StatusLabels>();
	});

	it("give a comparison of the options the linked object, and the project its type", () => {
		const byName = anyOfFilter<{ name: string }>({
			order: (a, b) => a.value.name.localeCompare(b.value.name),
		});
		expect(referenceField({ key: "id", filter: byName }).filter?.order).toBeTypeOf("function");
		// @ts-expect-error — there is no such order
		expect(anyOfFilter({ order: "size" }).order).toBe("size");
	});
});

describe("the declarations of the built package: what is read", () => {
	const filters = defineGlobalFilters({
		period: periodFilter({ required: true, initial: SemanticPeriod.ThisMonth }),
		customer: entityFilter("customers"),
		search: textFilter(),
	});

	it("give loadData a required filter always, and an optional one maybe", () => {
		expectTypeOf<LoadValues<typeof filters>["period"]>().toEqualTypeOf<PeriodRange>();
		expectTypeOf<LoadValues<typeof filters>["customer"]>().toEqualTypeOf<string | undefined>();
		// @ts-expect-error — a required filter needs a value to start with
		expect(() => defineGlobalFilters({ period: periodFilter({ required: true }) })).toThrow(
			/period/,
		);
	});

	it("take a select of the forms, and a lazy preview", () => {
		expectTypeOf<EntityFilterSelectRegistry>().toBeObject();
		expectTypeOf<EntityPreviewRegistry>().toBeObject();
		expect(filters.customer.collection).toBe("customers");
	});
});

describe("the declarations of the built package: the rest", () => {
	it("give the groups in the form of the table and the list of the kit", () => {
		expectTypeOf<GroupRange>().toExtend<RowGroup>();
	});

	it("give the adapter of React Router and the library for tests by their entries", () => {
		expect(useReactRouterAddress).toBeTypeOf("function");
		expect(Object.keys(bookListFields)).toContain("author");
		expect(bookListProjection.model.name).toBe("books");
	});
});

describe("the declarations of the built package, as a whole", () => {
	it("pass in a project that checks the types of its libraries, without skipLibCheck", () => {
		const packageDir = fileURLToPath(new URL("..", import.meta.url));
		const run = spawnSync(
			process.execPath,
			[
				join(packageDir, "node_modules", "typescript", "bin", "tsc"),
				...["--noEmit", "--strict", "--skipLibCheck", "false", "--ignoreConfig"],
				...["--target", "es2024", "--module", "nodenext", "--jsx", "react-jsx"],
				...["--lib", "es2024,dom,dom.iterable", "--types", ""],
				...["dist/index.d.ts", "dist/react-router/index.d.ts", "dist/testing/index.d.ts"],
			],
			{ cwd: packageDir, encoding: "utf8" },
		);

		expect(run.stdout).toBe("");
		expect(run.status).toBe(0);
	});
});
