import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
	type CellDisplays,
	type CollectionCard,
	type CollectionManager,
	type CollectionPrimaryAction,
	CollectionShell,
	type CollectionShellProps,
	type CollectionShown,
	useCollectionManager,
} from "@verstat/collection";
import { defineModel, SyncKind } from "@verstat/contract";
import {
	byId,
	dateField,
	defineFields,
	defineGlobalFilters,
	defineProjection,
	entityFilter,
	enumField,
	numberField,
	type ProjectionItem,
	periodFilter,
	referenceField,
	referenceListField,
	textField,
	type UseProjectionInput,
} from "@verstat/dataset";
import { SemanticPeriod, zIsoDateTime } from "@verstat/values";
import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";

// The types as a project gets them: from the built package, by its own name, and not from the
// sources. The two can differ: the compiler unrolls an inferred type into the declarations.

const customerModel = defineModel({
	name: "customers",
	fields: { name: z.string().min(1) },
	sync: { kind: SyncKind.Catalog },
});
const orderModel = defineModel({
	name: "orders",
	fields: {
		number: z.string().min(1),
		status: z.enum(["new", "done"]),
		total: z.number(),
		acceptedAt: zIsoDateTime,
		customerId: z.string(),
		workerIds: z.array(z.string()),
	},
	sync: { kind: SyncKind.Catalog },
});

const orderProjection = defineProjection(orderModel, { customers: byId(customerModel) })({
	from: ["number", "status", "total", "acceptedAt"],
	derived: {
		customer: { compute: (order, { customers }) => customers.get(order.customerId) ?? null },
		workers: { compute: (order) => order.workerIds.map((id) => ({ id })) },
	},
});

const orderFields = defineFields(orderProjection, {
	number: textField({ search: true }),
	customer: referenceField({ key: "id", label: "name", filter: true, sort: true, group: true }),
	workers: referenceListField({ key: "id", group: true }),
	status: enumField({ values: ["new", "done"], filter: true }),
	total: numberField({ total: "sum" }),
	acceptedAt: dateField({ sort: true }),
});

const orderFilters = defineGlobalFilters({
	period: periodFilter({ required: true, initial: SemanticPeriod.ThisMonth }),
	customer: entityFilter("customers"),
});

type OrderItem = ProjectionItem<
	typeof orderProjection.model,
	typeof orderProjection.from,
	typeof orderProjection.derived
>;
type Input = UseProjectionInput<typeof orderProjection.lookups>;

const labels = {
	number: "Number",
	customer: "Customer",
	workers: "Workers",
	status: "Status",
	total: "Sum",
	acceptedAt: "Accepted",
};

/** The manager of a component, never called: only its types are checked. */
function useOrderCollection({ source, lookups }: Input) {
	return useCollectionManager({
		projection: orderProjection,
		fields: orderFields,
		fieldLabels: labels,
		initialSort: [{ field: "acceptedAt", direction: "desc" }],
		filters: orderFilters,
		filterTexts: { period: { label: "Period" }, customer: { label: "Customer" } },
		source,
		lookups,
		loadData: ({ period, customer }) => {
			expectTypeOf(period.from).toExtend<string>();
			expectTypeOf(customer).toEqualTypeOf<string | undefined>();
			return [];
		},
	});
}

describe("the declarations of the built package: the manager", () => {
	it("gives the items of the projection, and the values of the declared filters", () => {
		type Manager = ReturnType<typeof useOrderCollection>;

		expectTypeOf<Manager["items"][number]["number"]>().toEqualTypeOf<string>();
		expectTypeOf<Manager["items"][number]["customer"]>().toExtend<{ name: string } | null>();
		expectTypeOf<Manager>().toExtend<CollectionManager<OrderItem, typeof orderFilters>>();
		expectTypeOf<keyof Manager["globalFilters"]["applied"]>().toEqualTypeOf<
			"period" | "customer"
		>();
	});

	it("asks for a label of every field, and sorts to start with only by a field that sorts", () => {
		type Options = Parameters<
			typeof useCollectionManager<
				typeof orderModel,
				typeof orderProjection.from,
				typeof orderProjection.lookups,
				typeof orderProjection.derived,
				typeof orderFilters,
				typeof orderFields
			>
		>[0];

		expectTypeOf<keyof Options["fieldLabels"]>().toEqualTypeOf<keyof typeof labels>();
		expectTypeOf<NonNullable<Options["initialSort"]>[number]["field"]>().toEqualTypeOf<
			"customer" | "acceptedAt"
		>();
		expect(useCollectionManager).toBeTypeOf("function");
	});
});

describe("the declarations of the built package: how a value is shown", () => {
	it("gives the value of the field and the item, and has no way for a list of links", () => {
		type Displays = CellDisplays<typeof orderFields, OrderItem>;

		expectTypeOf<keyof Displays>().toEqualTypeOf<
			"number" | "customer" | "status" | "total" | "acceptedAt"
		>();
		const displays: Displays = {
			total: { format: (total) => total.toFixed(2) },
			status: { render: (order) => order.status },
		};
		expect(displays.total?.format?.(3)).toBe("3.00");
	});

	it("takes a card with a height, a number or a function of the item", () => {
		const card: CollectionCard<OrderItem> = {
			height: (order) => (order.customer ? 40 : 20),
			render: (order) => order.number,
		};
		expect(card.height).toBeTypeOf("function");
		// @ts-expect-error -- a height has to be promised
		const withoutHeight: CollectionCard<OrderItem> = { render: () => null };
		expect(withoutHeight.height).toBeUndefined();
	});
});

describe("the declarations of the built package: the shell", () => {
	type Props = CollectionShellProps<OrderItem, typeof orderFilters, typeof orderFields>;

	it("takes the words of the directions only of the fields that sort", () => {
		expectTypeOf<keyof NonNullable<Props["sortWords"]>>().toEqualTypeOf<
			"customer" | "acceptedAt"
		>();
		expect(CollectionShell).toBeTypeOf("function");
	});

	it("tells what is shown by the items of the collection", () => {
		expectTypeOf<Parameters<NonNullable<Props["onShownChange"]>>[0]>().toEqualTypeOf<
			CollectionShown<OrderItem>
		>();
	});

	it("doesn't turn the main action off without a reason", () => {
		const action: CollectionPrimaryAction = {
			label: "New order",
			onClick: () => {},
			// @ts-expect-error -- the reason has to be said in words
			disabled: true,
		};
		expect(action.label).toBe("New order");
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
				...["dist/index.d.ts"],
			],
			{ cwd: packageDir, encoding: "utf8" },
		);

		expect(run.stdout).toBe("");
		expect(run.status).toBe(0);
	});
});
