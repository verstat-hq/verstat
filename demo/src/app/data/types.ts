import type { IsoDateTime, PlainDate } from "@verstat/values";

export type OrderStatus = "new" | "work" | "wait" | "done" | "off";
export type Device =
	| "washer"
	| "dryer"
	| "oven"
	| "hob"
	| "fridge"
	| "dishwasher"
	| "hood"
	| "coffee"
	| "boiler"
	| "microwave"
	| "conditioner"
	| "small";
export type Payment = "cash" | "card" | "invoice";

export interface OrderPart {
	partId: string;
	count: number;
}

export interface Order {
	id: string;
	date: PlainDate;
	start: IsoDateTime;
	/** Minutes on the clock of the workshop since midnight, to sort within a day. */
	minute: number;
	/** How long the visit takes, minutes. */
	duration: number;
	/** The number of a phrase of the records, or a text of one's own for an order made in the form. */
	fault: number;
	text?: string;
	device: Device;
	clientId: string;
	masterId: string;
	status: OrderStatus;
	/** The works by the numbers of their names, with a price each, UAH. */
	works: readonly { work: number; price: number }[];
	parts: readonly OrderPart[];
	/** The whole sum, UAH. */
	sum: number;
	paid: boolean;
	payment: Payment;
	warranty: boolean;
	/** The number of a note of the records, or a text of one's own. */
	note?: number;
	comment?: string;
}

export interface Client {
	id: string;
	index: number;
	/** The name of a client made in the form. */
	name?: string;
	phone: string;
	street: number;
	house: number;
	address?: string;
	kind: "home" | "business";
	since: PlainDate;
}

export interface Master {
	id: string;
	index: number;
	/** The color of the master in the calendar, a hex a person picks. */
	color: string;
	level: "senior" | "master" | "trainee";
}

export interface Part {
	id: string;
	index: number;
	code: string;
	category: "washer" | "oven" | "fridge" | "coffee" | "other";
	shelf: string;
	count: number;
	min: number;
	price: number;
	/** How many are on their way from a supplier. */
	ordered: number;
}
