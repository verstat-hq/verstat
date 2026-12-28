import { byId, defineProjection, type ProjectionItem } from "@verstat/dataset";
import { moneyToMinor } from "@verstat/values";
import { customerModel, repairModel, workerModel } from "./models";

/** Money is a string. As a number it can be sorted, narrowed and totalled. */
const amountOf = (price: string): number => (moneyToMinor(price) ?? 0) / 100;

export const repairProjection = defineProjection(repairModel, {
	customers: byId(customerModel),
	workers: byId(workerModel),
})({
	from: ["number", "device", "status", "receivedAt", "isWarranty"],
	derived: {
		// what the screen needs of the customer, and not the whole record
		customer: {
			compute: (repair, { customers }) => {
				const customer = repair.customerId ? customers.get(repair.customerId) : undefined;
				return customer ? { id: customer.id, name: customer.name, phone: customer.phone } : null;
			},
		},
		// each worker once, however many jobs of theirs there are
		workers: {
			compute: (repair, { workers }) =>
				[...new Set(repair.jobs.map((job) => job.workerId))]
					.map((id) => workers.get(id))
					.filter((worker) => worker !== undefined)
					.map(({ id, name }) => ({ id, name })),
		},
		jobs: {
			compute: (repair) =>
				repair.jobs.map((job) => ({ worker: { id: job.workerId }, price: amountOf(job.price) })),
		},
		price: {
			compute: (repair): number => repair.jobs.reduce((sum, job) => sum + amountOf(job.price), 0),
		},
	},
});

export type RepairItem = ProjectionItem<
	typeof repairProjection.model,
	typeof repairProjection.from,
	typeof repairProjection.derived
>;
