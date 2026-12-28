import { useMutationRunner, useReadRunner } from "@verstat/api-client";
import { useChangePassword, useSession } from "@verstat/auth/client";
import { createAuth } from "@verstat/auth/server";
import { useCollectionManager } from "@verstat/collection";
import {
	type FieldLabels,
	useEntityOverlays,
	useEntityPreview,
	useLocalFilters,
	useOrdering,
} from "@verstat/dataset";
import {
	type EntityAttributes,
	useEntityForm,
	useFieldErrorText,
	useLeaveForm,
	useQuickCreate,
} from "@verstat/forms";
import { createRateCounter } from "@verstat/server";
import { type DateTimeRangeValue, useDateTimeRangeText } from "@verstat/ui";
import { useServices } from "../pages/api-client/samples/services";
import { createApp as createAppWithSignIn } from "../pages/auth/samples/app";
import { notes } from "../pages/auth/samples/notes";
import { useNotes } from "../pages/auth/samples/use-notes";
import {
	repairModel,
	repairPartModel,
	repairPhotoModel,
} from "../pages/contract/samples/repair-models";
import { serviceModel } from "../pages/contract/samples/service-model";
import {
	useRepairs,
	useWorkers,
	useCustomers as useWorkshopCustomers,
} from "../pages/dataset/samples/entities";
import { repairProjection } from "../pages/dataset/samples/repair.projection";
import { repairListFields } from "../pages/dataset/samples/repair-list.fields";
import { repairListFilters } from "../pages/dataset/samples/repair-list.filters";
import { useRepairItems } from "../pages/dataset/samples/use-repair-items";
import { bookingSource } from "../pages/forms/samples/booking-source";
import CustomerForm from "../pages/forms/samples/CustomerForm";
import { CustomerSelect } from "../pages/forms/samples/CustomerSelect";
import { customerModel } from "../pages/forms/samples/customer-model";
import { useCustomers } from "../pages/forms/samples/customers";
import { useRepairAttributes } from "../pages/forms/samples/repair-attributes";
import { repairModel as formRepairModel } from "../pages/forms/samples/repair-model";
import { repairsPort } from "../pages/forms/samples/repairs-port";
import { createApp } from "../pages/server/samples/app";
import { services } from "../pages/server/samples/schema";

/**
 * Types an application lets TypeScript infer from the packages, exported with no annotation.
 *
 * The type check is the test: the site compiles with `declaration: true`, as an application may, and
 * for an export like these TypeScript has to write the type by a name of a public entry. A type
 * declared under another name in a file the package doesn't export fails it with TS2883, TS2742
 * before TypeScript 7.
 */

interface Filter<T> {
	initial: T;
}

const filter = <T>(initial: T): Filter<T> => ({ initial });

/** The filters of an application, with a period among them. */
export const filters = { period: filter<DateTimeRangeValue | null>(null) };

/** A hook of an application over a hook of the kit. */
export const usePeriodText = () => useDateTimeRangeText();

/** A hook of an entity with a method of its own, as an application writes it over the data hooks. */
export const useServicesWithTotals = () => ({
	...useServices(),
	totals: useReadRunner<Record<string, string>>({}, "services", "custom"),
	sending: useMutationRunner("services"),
});

/**
 * The application of a server, with the types of all its routes, a table with its columns, and a
 * counter of requests that several routes share.
 */
export const server = {
	createApp,
	services,
	attempts: createRateCounter({ limit: 10, windowMs: 60_000 }),
};

/** Sign-in put together apart from the application, the hooks over it, and an application with it. */
export const signIn = createAuth({
	getDb: () => {
		throw new Error("the type check is the test: nothing is called");
	},
});
export const useAccount = () => ({ ...useSession(), ...useChangePassword(), notes: useNotes() });
export const serverWithSignIn = { createApp: createAppWithSignIn, notes };

/** The forms of an application: over a port, over the hook of an entity, and what stands around them. */
export const useRepairForm = () => {
	const attributes = useRepairAttributes();
	const form = useEntityForm({ model: formRepairModel, attributes, port: repairsPort });
	return { attributes, form, leave: useLeaveForm(form), textOf: useFieldErrorText() };
};
export const useCustomerForm = (attributes: EntityAttributes<typeof customerModel>) =>
	useEntityForm({ model: customerModel, attributes, entity: useCustomers() });
export const forms = { bookingSource, selects: { customers: CustomerSelect }, repairsPort };
export const useNewCustomer = () =>
	useQuickCreate({
		enabled: true,
		Form: CustomerForm,
		reload: useCustomers().getList,
		value: null,
		onChange: () => {},
	});

/** The showing of records: what is declared, what a component of its own puts together, and a collection. */
export const records = { repairProjection, repairListFields, repairListFilters };
export const useRepairBoard = () => {
	const repairs = useRepairItems("board");
	const local = useLocalFilters(repairs.items, repairListFields, repairs.facets);
	const ordering = useOrdering(
		{ items: repairs.items, passed: local.passed, groupIndex: repairs.groupIndex },
		repairListFields,
		"en",
		{ yes: "Yes", no: "No" },
	);
	const overlays = useEntityOverlays({
		scope: "board",
		collection: "repairs",
		onChanged: repairs.reload,
	});
	return { ...repairs, local, ordering, overlays, customer: useEntityPreview("customers") };
};
export const useRepairManager = (labels: FieldLabels<typeof repairListFields>) => {
	const source = useRepairs();
	const lookups = { customers: useWorkshopCustomers(), workers: useWorkers() };
	return useCollectionManager({
		projection: repairProjection,
		fields: repairListFields,
		fieldLabels: labels,
		filters: repairListFilters,
		filterTexts: { period: { label: "Period" }, customer: { label: "Customer" } },
		source,
		lookups,
		loadData: ({ period }) => [source.getList({ dateFrom: period.from, dateTo: period.to })],
	});
};

/**
 * The registry of the models of a product, of every kind: the type of a model has to be written
 * whole, with its generic parameters.
 */
export const models = {
	services: serviceModel,
	repairs: repairModel,
	repairParts: repairPartModel,
	repairPhotos: repairPhotoModel,
};
