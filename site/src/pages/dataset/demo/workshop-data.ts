import { toIsoDateTime, toMoney, zPhoneNumber } from "@verstat/values";
import { type Customer, type Repair, RepairStatus, type Worker } from "../samples/models";

/** Everything the server of the demos holds. */
export interface WorkshopData {
	customers: readonly Customer[];
	workers: readonly Worker[];
	/** The newest first. */
	repairs: readonly Repair[];
}

const DAY_MS = 24 * 60 * 60 * 1000;
/** Over how many days the repairs are spread, up to now. */
const DAYS = 400;

const FIRST_NAMES = [
	"Anna",
	"Borys",
	"Daryna",
	"Ivan",
	"Kateryna",
	"Lev",
	"Maria",
	"Nazar",
	"Olha",
	"Petro",
	"Sofia",
	"Yurii",
];
const LAST_NAMES = [
	"Bondar",
	"Honchar",
	"Kovalchuk",
	"Koval",
	"Lysenko",
	"Marchuk",
	"Melnyk",
	"Moroz",
	"Petrenko",
	"Shevchuk",
	"Tkachuk",
	"Vovk",
];
const WORKER_NAMES = [
	"Andrii Savchuk",
	"Halyna Rudenko",
	"Maksym Bilyk",
	"Oksana Kravets",
	"Roman Hnatiuk",
	"Taras Polishchuk",
];
export const DEVICES = [
	"Coffee machine",
	"Cordless drill",
	"Food processor",
	"Hair dryer",
	"Kettle",
	"Microwave oven",
	"Sewing machine",
	"Vacuum cleaner",
	"Washing machine",
];
const JOBS = [
	{ title: "Inspection", price: 200 },
	{ title: "Cleaning", price: 350 },
	{ title: "New cable", price: 280 },
	{ title: "New motor", price: 2400 },
	{ title: "New seal", price: 320 },
	{ title: "Board repair", price: 1500 },
];

/** Random numbers that are the same every time: a page looks the same after a refresh. */
function randomOf(seed: number): () => number {
	let state = seed;
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
		mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
		return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
	};
}

/** An identifier in the form of a UUID: a kind of record and its number. */
const idOf = (kind: number, index: number): string =>
	`${String(kind).padStart(8, "0")}-0000-4000-8000-${String(index).padStart(12, "0")}`;

/** The status by the age of a repair: the old ones are given back, the new ones aren't begun. */
function statusOf(ageDays: number, chance: number): RepairStatus {
	if (ageDays > 40) return RepairStatus.Returned;
	if (ageDays < 3) return chance < 0.7 ? RepairStatus.New : RepairStatus.InProgress;
	if (chance < 0.15) return RepairStatus.New;
	if (chance < 0.5) return RepairStatus.InProgress;
	return chance < 0.75 ? RepairStatus.Ready : RepairStatus.Returned;
}

/** A workshop with so many repairs, received up to `now`. The names are made up. */
export function workshopData(size: number, now: number): WorkshopData {
	const random = randomOf(size);
	const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)] as T;
	const stamp = toIsoDateTime(new Date(now - DAYS * DAY_MS).toISOString());
	const stamps = { createdAt: stamp, updatedAt: stamp };

	const customers = FIRST_NAMES.flatMap((first, row) =>
		LAST_NAMES.map((last, column) => {
			const index = row * LAST_NAMES.length + column;
			return {
				id: idOf(1, index),
				name: `${first} ${last}`,
				phone: zPhoneNumber.parse(`+380670000${String(index).padStart(3, "0")}`),
				...stamps,
			};
		}),
	);
	const workers = WORKER_NAMES.map((name, index) => ({ id: idOf(2, index), name, ...stamps }));

	const repairs = Array.from({ length: size }, (_, index): Repair => {
		const ageDays = ((index + random()) / size) * DAYS;
		const jobs = new Map<string, Repair["jobs"][number]>();
		// one in twelve waits for somebody to take it
		for (let left = random() < 0.08 ? 0 : 1 + Math.floor(random() * 3); left > 0; left--) {
			const { title, price } = pick(JOBS);
			jobs.set(title, {
				title,
				workerId: pick(workers).id,
				price: toMoney(`${price + Math.floor(random() * 10) * 10}.00`),
			});
		}
		return {
			id: idOf(3, index),
			number: `R-${10_000 + size - index}`,
			device: pick(DEVICES),
			// one in ten came with no name
			customerId: random() < 0.1 ? null : pick(customers).id,
			status: statusOf(ageDays, random()),
			receivedAt: toIsoDateTime(new Date(now - ageDays * DAY_MS).toISOString()),
			isWarranty: random() < 0.2,
			jobs: [...jobs.values()],
			...stamps,
		};
	});

	return { customers, workers, repairs };
}
