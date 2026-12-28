import {
	booleanField,
	dateField,
	defineFields,
	enumField,
	numberField,
	referenceField,
	referenceListField,
	textField,
} from "@verstat/dataset";
import { RepairStatus } from "./models";
import { repairProjection } from "./repair.projection";

export const repairListFields = defineFields(repairProjection, {
	number: textField({ search: true, sort: true, width: 110 }),
	device: textField({ search: true, grow: 1, minWidth: 160 }),
	customer: referenceField({
		key: "id",
		label: "name",
		search: ["name", "phone"],
		filter: true,
		sort: true,
		group: true,
		grow: 1,
		minWidth: 150,
	}),
	workers: referenceListField({
		key: "id",
		label: "name",
		filter: true,
		group: true,
		maxLines: 2,
		width: 160,
		// under a worker, their own jobs are counted, and not the whole repairs
		from: { list: "jobs", path: "worker.id" },
	}),
	status: enumField({
		values: Object.values(RepairStatus),
		filter: true,
		sort: true,
		group: true,
		width: 130,
	}),
	isWarranty: booleanField({ filter: true, width: 110 }),
	receivedAt: dateField({ sort: true, width: 190 }),
	price: numberField({
		filter: true,
		sort: true,
		total: "sum",
		from: { list: "jobs", path: "price" },
		align: "end",
		width: 120,
	}),
});
