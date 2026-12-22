/**
 * The data of the stand of the table: made-up repair orders of a workshop, from a seed.
 *
 * The stand is there to develop the table and the list apart from any collection
 * (docs/decisions/0054-table-and-virtual-list.md, point 10). The data comes from a seed: a run with
 * the same numbers gives the same records, and the measurements repeat.
 *
 * Names, services and comments are data, not labels of the interface: they aren't translated, and
 * stay as they are written here in any language of the site.
 */

export enum LabStatus {
	New = "new",
	Confirmed = "confirmed",
	Done = "done",
	Cancelled = "cancelled",
	NoShow = "noShow",
}

export interface LabRecord {
	id: string;
	number: number;
	/** The day of the order, `YYYY-MM-DD`. */
	date: string;
	client: string;
	phone: string;
	master: string;
	status: LabStatus;
	/** The services of the order, one to five: the row is as many lines of text high. */
	services: string[];
	/** The total, UAH. */
	total: number;
	paid: boolean;
	comment: string;
	/** The values of the extra columns, to make up 20 and 80. */
	extra: string[];
}

const FIRST = [
	"Emma",
	"Liam",
	"Olivia",
	"Noah",
	"Ava",
	"Ethan",
	"Mia",
	"Lucas",
	"Sofia",
	"Mason",
	"Isla",
	"Oscar",
	"Hanna",
	"Victor",
	"Kate",
	"Roman",
];
const LAST = [
	"Carter",
	"Bennett",
	"Hughes",
	"Foster",
	"Morgan",
	"Reed",
	"Parker",
	"Sutton",
	"Wells",
	"Hayes",
	"Brooks",
	"Lambert",
	"Dalton",
	"Moss",
];
const MASTERS = [
	"Ada N.",
	"Ben O.",
	"Clara W.",
	"Dan K.",
	"Elena M.",
	"Felix B.",
	"Grace L.",
	"Hugo P.",
];
const SERVICES = [
	"Diagnostics",
	"Cleaning",
	"Battery replacement",
	"Screen replacement",
	"Keyboard repair",
	"Data backup",
	"Port repair",
	"Thermal paste",
	"Software setup",
	"Charger check",
	"Water damage repair",
	"Calibration",
];
const COMMENTS = [
	"",
	"",
	"The customer asked not to hurry",
	"Sticky keys after a spill: clean the keyboard before the test",
	"Overheats under load: run the stress test in short rounds with ten-minute pauses, or it shuts down",
	"Moved from last week",
	"Paid by card",
];
const STATUSES = Object.values(LabStatus);

/** A simple deterministic generator: the same seed, the same numbers. */
function mulberry32(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

// The index is always inside the list: the generator gives numbers below 1.
const pick = <T>(random: () => number, list: readonly T[]): T =>
	list[Math.floor(random() * list.length)] as T;

/** Generate `count` records. `extraCount` is how many values for the extra columns. */
export function generateRecords(count: number, seed: number, extraCount: number): LabRecord[] {
	const random = mulberry32(seed);
	const start = Date.UTC(2026, 0, 1);
	const records: LabRecord[] = [];
	for (let i = 0; i < count; i++) {
		const serviceCount = 1 + Math.floor(random() ** 2 * 5);
		const services = new Set<string>();
		while (services.size < serviceCount) services.add(pick(random, SERVICES));
		const day = new Date(start + Math.floor(random() * 300) * 86_400_000);
		records.push({
			id: `v${seed}-${i}`,
			number: 10_000 + i,
			date: day.toISOString().slice(0, 10),
			client: `${pick(random, LAST)} ${pick(random, FIRST)}`,
			phone: `+380 ${Math.floor(50 + random() * 49)} ${String(Math.floor(random() * 1e7)).padStart(7, "0")}`,
			master: pick(random, MASTERS),
			status: pick(random, STATUSES),
			services: [...services],
			total: Math.round(300 + random() * 4700),
			paid: random() > 0.3,
			comment: pick(random, COMMENTS),
			extra: Array.from(
				{ length: extraCount },
				(_, k) => `${String.fromCharCode(65 + (k % 26))}-${Math.floor(random() * 1000)}`,
			),
		});
	}
	return records;
}

/** The same record with other values, "edit one record": a new object, the same key. */
export function editRecord(record: LabRecord, seed: number): LabRecord {
	const random = mulberry32(seed);
	return {
		...record,
		total: Math.round(300 + random() * 4700),
		status: pick(random, STATUSES),
		comment: "Edited on the stand",
	};
}
