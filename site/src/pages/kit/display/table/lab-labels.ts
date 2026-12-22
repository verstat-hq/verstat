import type { LabStatus } from "./generate";

/**
 * The labels of the data of the stand in the language of the site: the headers of the columns, the
 * statuses, "yes" and "no".
 *
 * They are made once, by the hook `useLabLabels`, and go through the stand as a value: the columns,
 * the card and what stands for a collection don't know the dictionary; they get ready strings, as
 * a collection would give them from the description of its fields.
 */
export interface LabLabels {
	columns: LabColumnLabels;
	/** The labels of the value "paid": yes and no. */
	paid: { yes: string; no: string };
	status: Record<LabStatus, string>;
}

export interface LabColumnLabels {
	number: string;
	date: string;
	client: string;
	services: string;
	total: string;
	status: string;
	phone: string;
	master: string;
	paid: string;
	comment: string;
	actions: string;
	/** The header of an extra column by its number, counted from one. */
	extra: (number: number) => string;
}
