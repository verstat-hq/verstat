import type { RowGroup } from "@verstat/ui";

/**
 * The data of the stand of the list: made-up tickets of a workshop.
 *
 * A record is a formula of its number: no `Math.random`, no time of the device. The same number
 * gives the same ticket at any volume, and a smaller set is the start of a larger one.
 *
 * Names, models of devices and notes are data, not labels of the interface: they are written in
 * Latin letters and aren't translated.
 */
export interface ListTicket {
	/** The key of the record: `T-00001`. */
	id: string;
	device: string;
	customer: string;
	workshop: string;
	technician: string;
	/** The note of the ticket; an empty string means there is none, and the card is lower. */
	note: string;
}

/** The data of the header of a group: its name, and how many tickets it has. */
export interface TicketGroupHeader {
	label: string;
	count: number;
}

/** The rows in the order of display and the groups over them: what the list gets ready. */
export interface TicketView {
	rows: ListTicket[];
	groups: RowGroup<TicketGroupHeader>[] | undefined;
}

const WORKSHOPS = [
	"Harbor Street",
	"Hillcrest",
	"North Gate",
	"Old Mill",
	"Riverside",
	"Station Square",
];
/** Four technicians for each workshop, in the order of the workshops. */
const TECHNICIANS = [
	"Ada Novak",
	"Ben Ortiz",
	"Clara Weiss",
	"Dan Kovacs",
	"Elena Marsh",
	"Felix Braun",
	"Grace Lind",
	"Hugo Petit",
	"Ines Duarte",
	"Jonas Falk",
	"Karin Holm",
	"Leo Tanner",
	"Mira Stone",
	"Nils Berg",
	"Olga Reyes",
	"Paul Hartmann",
	"Quinn Abbott",
	"Rosa Vidal",
	"Sam Okafor",
	"Tessa Lang",
	"Uma Keller",
	"Viktor Hale",
	"Wendy Cho",
	"Yuri Maes",
];
const TECHNICIANS_PER_WORKSHOP = 4;
const DEVICES = [
	"Lumen Book 14",
	"Lumen Book 16",
	"Aster Phone 9",
	"Aster Phone 9 Pro",
	"Kite Tab 11",
	"Nord Watch 3",
	"Pixelon S2",
	"Orbit Pad Mini",
	"Volta Laptop 15",
	"Echo Buds 2",
];
const FIRST_NAMES = [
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
];
const LAST_NAMES = [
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
];
const NOTES = [
	"Call before any paid work",
	"Keep the customer's data",
	"Came without a charger",
	"Warranty case: check the receipt",
	"Needed by Friday",
];

/** A number 0…1 of the number of the record and of the field: a formula, not a generator with a state. */
function roll(index: number, field: number): number {
	let t = (Math.imul(index + 1, 0x9e3779b1) ^ Math.imul(field + 1, 0x85ebca6b)) >>> 0;
	t = Math.imul(t ^ (t >>> 15), t | 1);
	t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function pick(list: readonly string[], index: number, field: number): string {
	return list[Math.floor(roll(index, field) * list.length)] ?? "";
}

/** The first `count` tickets, in the order of their numbers. */
export function generateTickets(count: number): ListTicket[] {
	const tickets: ListTicket[] = [];
	for (let i = 0; i < count; i++) {
		const workshop = Math.floor(roll(i, 0) * WORKSHOPS.length);
		const technician =
			workshop * TECHNICIANS_PER_WORKSHOP + Math.floor(roll(i, 1) * TECHNICIANS_PER_WORKSHOP);
		tickets.push({
			id: `T-${String(i + 1).padStart(5, "0")}`,
			device: pick(DEVICES, i, 2),
			customer: `${pick(FIRST_NAMES, i, 3)} ${pick(LAST_NAMES, i, 4)}`,
			workshop: WORKSHOPS[workshop] ?? "",
			technician: TECHNICIANS[technician] ?? "",
			// Every fourth ticket has a note.
			note: roll(i, 5) < 0.25 ? pick(NOTES, i, 6) : "",
		});
	}
	return tickets;
}

function compare(a: string, b: string): number {
	return a < b ? -1 : a > b ? 1 : 0;
}

/** Where the run of rows with the same value of the field, started at `start`, ends. */
function runEnd(
	rows: readonly ListTicket[],
	start: number,
	limit: number,
	field: "workshop" | "technician",
): number {
	const value = rows[start]?.[field];
	let end = start;
	while (end < limit && rows[end]?.[field] === value) end++;
	return end;
}

/**
 * Lay the tickets out in groups: the work of whoever gives the list its rows, since the list
 * itself neither sorts nor groups.
 *
 * `levels`: 0 — no groups, 1 — by workshop, 2 — by workshop and technician. The groups go in the
 * order they appear, a parent before the nested ones; the groups of the lowest level cover the rows
 * entirely.
 */
export function groupTickets(tickets: readonly ListTicket[], levels: number): TicketView {
	if (levels <= 0) return { rows: [...tickets], groups: undefined };

	const rows = [...tickets].sort(
		(a, b) =>
			compare(a.workshop, b.workshop) || (levels > 1 ? compare(a.technician, b.technician) : 0),
	);
	const groups: RowGroup<TicketGroupHeader>[] = [];
	let start = 0;
	while (start < rows.length) {
		const end = runEnd(rows, start, rows.length, "workshop");
		const workshop = rows[start]?.workshop ?? "";
		groups.push({
			key: workshop,
			depth: 0,
			start,
			count: end - start,
			header: { label: workshop, count: end - start },
		});
		if (levels > 1) {
			let inner = start;
			while (inner < end) {
				const innerEnd = runEnd(rows, inner, end, "technician");
				const technician = rows[inner]?.technician ?? "";
				groups.push({
					key: `${workshop}/${technician}`,
					depth: 1,
					start: inner,
					count: innerEnd - inner,
					header: { label: technician, count: innerEnd - inner },
				});
				inner = innerEnd;
			}
		}
		start = end;
	}
	return { rows, groups };
}
