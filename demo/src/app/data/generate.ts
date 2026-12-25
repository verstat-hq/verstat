import { CALENDAR_PALETTE } from "@verstat/ui";
import {
	addDaysToPlainDate,
	type PlainDate,
	type TimeString,
	toPlainDate,
	zonedWallTimeToUtc,
} from "@verstat/values";
import type { Client, Device, Master, Order, OrderStatus, Part } from "./types";

/** The workshop keeps its hours by this clock, wherever the device is. */
export const TIME_ZONE = "Europe/Kyiv";
export const CURRENCY = "UAH";

/** Numbers that look random and are the same at every start: the workshop is always the same one. */
function sequence(seed: number): () => number {
	let state = seed;
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let t = Math.imul(state ^ (state >>> 15), 1 | state);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const DEVICES: readonly Device[] = [
	"washer",
	"oven",
	"fridge",
	"dishwasher",
	"hob",
	"hood",
	"coffee",
	"washer",
	"boiler",
	"microwave",
	"dryer",
	"fridge",
	"hob",
	"washer",
	"conditioner",
	"dishwasher",
	"oven",
	"fridge",
	"small",
	"small",
];

/** Who mends what, by the numbers of the masters. */
const MASTERS_OF: Partial<Record<Device, readonly number[]>> = {
	washer: [0, 4],
	dryer: [0],
	oven: [1],
	hob: [1, 3],
	hood: [1],
	fridge: [2],
	coffee: [2],
	microwave: [3],
	boiler: [5],
	conditioner: [5, 2],
	dishwasher: [0, 4],
	small: [3],
};

const PARTS_OF: Partial<Record<Device, readonly number[]>> = {
	washer: [0, 1, 2, 3, 4, 5, 6, 7],
	dryer: [1, 4],
	oven: [8, 9, 10],
	hob: [11, 12, 13],
	hood: [10],
	fridge: [14, 15, 16, 17, 18, 19],
	coffee: [20, 21],
	dishwasher: [22, 23, 24],
	boiler: [25, 26],
	microwave: [27, 28],
	small: [29],
};

/** How many visits a day has, from the past to the future; the ninth from the end is today. */
const FIRST_DAY = -20;
const VISITS = [2, 3, 2, 0, 3, 2, 3, 2, 3, 0, 2, 3, 3, 2, 2, 0, 3, 3, 2, 3, 7, 6, 5, 0, 3, 2, 1, 1];

export function timeOf(minute: number): TimeString {
	const hours = String(Math.floor(minute / 60)).padStart(2, "0");
	return `${hours}:${String(minute % 60).padStart(2, "0")}` as TimeString;
}

export function makeMasters(): Master[] {
	const levels: Master["level"][] = [
		"senior",
		"senior",
		"master",
		"master",
		"master",
		"master",
		"trainee",
	];
	return levels.map((level, index) => ({
		id: `m${index}`,
		index,
		color: CALENDAR_PALETTE[(index * 3 + 1) % CALENDAR_PALETTE.length] as string,
		level,
	}));
}

export function makeClients(today: PlainDate): Client[] {
	const next = sequence(7);
	return Array.from({ length: 25 }, (_, index) => ({
		id: `c${index}`,
		index,
		// Nobody's number: it is right in form, and the ones that begin with zeros aren't given out.
		phone: `+38067000${String(1000 + Math.floor(next() * 8999))}`,
		street: Math.floor(next() * 12),
		house: 1 + Math.floor(next() * 60),
		kind: [18, 19, 23].includes(index) ? "business" : "home",
		since: addDaysToPlainDate(today, -30 - Math.floor(next() * 900)),
	}));
}

const PART_PRICES = [
	780, 340, 960, 890, 260, 1150, 640, 210, 720, 830, 690, 2350, 4200, 190, 580, 5900, 170, 740,
	1320, 310, 1480, 120, 560, 280, 640, 230, 870, 1680, 60, 450,
];

export function makeParts(): Part[] {
	const next = sequence(21);
	return PART_PRICES.map((price, index) => {
		const min = 1 + Math.floor(next() * 5);
		// Three have run out, five are close to the minimum, the rest are in plenty.
		const count = [4, 12, 20].includes(index)
			? 0
			: [1, 8, 14, 22, 27].includes(index)
				? Math.max(1, min - 1)
				: min + 1 + Math.floor(next() * 12);
		const category =
			index < 8
				? "washer"
				: index < 14
					? "oven"
					: index < 20
						? "fridge"
						: index < 22
							? "coffee"
							: "other";
		return {
			id: `p${index}`,
			index,
			code: `${"ABCDE"[index % 5]}${1200 + index * 37}`,
			category,
			shelf: `${"ABCD"[Math.floor(index / 8)]}-${(index % 8) + 1}`,
			count,
			min,
			price,
			ordered: [12, 20].includes(index) ? 4 : 0,
		};
	});
}

function statusOf(offset: number, position: number, chance: number): OrderStatus {
	if (offset < 0) return chance < 0.07 ? "off" : chance < 0.14 ? "wait" : "done";
	if (offset === 0)
		return (["done", "work", "new", "new", "wait", "new", "wait"] as const)[position] ?? "new";
	return chance < 0.2 ? "wait" : "new";
}

export function makeOrders(today: PlainDate, parts: readonly Part[]): Order[] {
	const next = sequence(42);
	const orders: Order[] = [];
	let number = 982;
	let phrase = 0;

	for (const [day, visits] of VISITS.entries()) {
		const offset = FIRST_DAY + day;
		const date = toPlainDate(addDaysToPlainDate(today, offset));
		let minute = 9 * 60;

		for (let position = 0; position < visits; position++) {
			// The phrases go round, so that today has the first ones, and no two alike.
			const fault = offset === 0 ? position : (phrase++ * 7 + 9) % DEVICES.length;
			const device = DEVICES[fault] as Device;
			const masters = MASTERS_OF[device] ?? [0];
			const status = statusOf(offset, position, next());
			const duration = [60, 90, 90, 120, 45][Math.floor(next() * 5)] as number;
			const choice = PARTS_OF[device] ?? [];
			const taken =
				choice.length > 0 && next() < 0.7
					? [choice[Math.floor(next() * choice.length)] as number]
					: [];
			if (taken.length > 0 && next() < 0.25) {
				const second = choice[(choice.indexOf(taken[0] as number) + 1) % choice.length] as number;
				if (!taken.includes(second)) taken.push(second);
			}
			const works = [
				{ work: 0, price: 400 },
				{ work: 1 + Math.floor(next() * 4), price: 300 + Math.floor(next() * 14) * 50 },
			];
			const used = taken.map((index) => ({ partId: `p${index}`, count: 1 }));
			const sum =
				works.reduce((total, work) => total + work.price, 0) +
				used.reduce((total, part) => total + (parts[Number(part.partId.slice(1))]?.price ?? 0), 0);

			orders.push({
				id: String(number++),
				date,
				start: zonedWallTimeToUtc(date, timeOf(minute), TIME_ZONE),
				minute,
				duration,
				fault,
				device,
				clientId: `c${offset === 0 ? position : Math.floor(next() * 25)}`,
				masterId: `m${masters[Math.floor(next() * masters.length)]}`,
				status,
				works,
				parts: used,
				sum,
				paid: status === "done" && next() < 0.8,
				payment: next() < 0.5 ? "card" : next() < 0.6 ? "cash" : "invoice",
				warranty: next() < 0.16,
				note: next() < 0.3 ? Math.floor(next() * 4) : undefined,
			});
			// Today several masters are out at once.
			minute += offset === 0 ? 75 : duration + (next() < 0.5 ? 0 : 30);
		}
	}
	return orders;
}
