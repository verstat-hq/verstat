import { Badge, type TableColumn } from "@verstat/ui";
import type { LabRecord } from "./generate";
import { formatDay, money, STATUS_COLOR } from "./lab-format";
import type { LabLabels } from "./lab-labels";

export interface LabColumnOptions {
	/** How many columns in all: 6, 20 or 80. */
	count: number;
	pinStart: boolean;
	pinEnd: boolean;
}

/**
 * The columns of the stand, as a collection would build them from the description of its fields:
 * text as it is, `format` for the dates and the money, `render` for the status and the services,
 * `lines` for the services and a long comment. The headers and the labels of the values come
 * ready, in the language of the site.
 */
export function labColumns(
	{ count, pinStart, pinEnd }: LabColumnOptions,
	labels: LabLabels,
): TableColumn<LabRecord>[] {
	const columns: TableColumn<LabRecord>[] = [
		{
			key: "number",
			header: labels.columns.number,
			width: 90,
			align: "end",
			sortable: true,
			pinned: pinStart ? "start" : undefined,
		},
		{
			key: "date",
			header: labels.columns.date,
			width: 120,
			sortable: true,
			format: (r) => formatDay(r.date),
		},
		{
			key: "client",
			header: labels.columns.client,
			width: 220,
			grow: 1.3,
			minWidth: 140,
			sortable: true,
			pinned: pinStart ? "start" : undefined,
		},
		{
			key: "services",
			header: labels.columns.services,
			width: 240,
			grow: 1.7,
			minWidth: 160,
			lines: (r) => r.services.length,
			format: (r) => r.services.join(", "),
			render: (r) => (
				<span className="flex min-w-0 flex-col" style={{ lineHeight: "var(--vt-line)" }}>
					{r.services.map((service) => (
						<span key={service} className="truncate">
							{service}
						</span>
					))}
				</span>
			),
		},
		{
			key: "total",
			header: labels.columns.total,
			width: 130,
			align: "end",
			sortable: true,
			format: (r) => money.format(r.total),
		},
		{
			key: "status",
			header: labels.columns.status,
			width: 150,
			sortable: true,
			format: (r) => labels.status[r.status],
			render: (r) => <Badge label={labels.status[r.status]} color={STATUS_COLOR[r.status]} />,
		},
	];

	if (count > 6) {
		columns.push(
			{ key: "phone", header: labels.columns.phone, width: 160 },
			{ key: "master", header: labels.columns.master, width: 140, sortable: true },
			{
				key: "paid",
				header: labels.columns.paid,
				width: 110,
				format: (r) => (r.paid ? labels.paid.yes : labels.paid.no),
			},
			{
				key: "comment",
				header: labels.columns.comment,
				width: 260,
				lines: (r) => (r.comment.length > 40 ? 2 : 1),
			},
		);
	}

	const extra = Math.max(0, count - columns.length - (pinEnd ? 1 : 0));
	for (let k = 0; k < extra; k++) {
		columns.push({
			key: `extra${k}`,
			header: labels.columns.extra(k + 1),
			width: 110 + (k % 4) * 20,
			format: (r) => r.extra[k] ?? "",
		});
	}

	if (pinEnd) {
		// The column of the actions counts in the named number: with six columns there are no extra
		// ones, and the last ordinary one gives up its place to it.
		if (columns.length >= count) columns.length = count - 1;
		columns.push({
			key: "actions",
			header: labels.columns.actions,
			width: 72,
			align: "center",
			pinned: "end",
			format: () => "···",
		});
	}
	return columns;
}

/** How many values a record needs for the extra columns. */
export const EXTRA_VALUES = 80;
