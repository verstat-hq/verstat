import { LabStatus } from "./generate";

/**
 * The formatters are made once: `Intl` in a loop is the dearest thing in the measurements of a
 * collection.
 *
 * Money is in hryvnias, in the Ukrainian format, in any language of the site: it is the format of
 * the data of the stand, not a label of the interface.
 */
export const money = new Intl.NumberFormat("uk", {
	style: "currency",
	currency: "UAH",
	maximumFractionDigits: 0,
});

/** A calendar date `YYYY-MM-DD` → `DD.MM.YYYY`, with no time zone: it is a day, not a moment. */
export const formatDay = (iso: string): string =>
	`${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

export const STATUS_COLOR: Record<LabStatus, string> = {
	[LabStatus.New]: "text-primary",
	[LabStatus.Confirmed]: "text-secondary",
	[LabStatus.Done]: "text-success",
	[LabStatus.Cancelled]: "text-error",
	[LabStatus.NoShow]: "text-warning",
};
