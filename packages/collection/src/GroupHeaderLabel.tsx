import type { GroupHeader } from "@verstat/dataset";
import { useTranslation } from "@verstat/i18n";
import { Count, cn } from "@verstat/ui";

export interface GroupHeaderLabelProps {
	header: GroupHeader;
	/** The level of the group: the value of a top one is bolder. */
	depth: number;
	/** The labels of the fields: the field of the level is named by them. */
	fieldLabels: Readonly<Record<string, string>>;
	/**
	 * The labels of the group of the records with no value, by the names of the fields: "Without a
	 * group". Without one it is the common "Not specified", the same as the option of the filter.
	 */
	emptyLabels?: Readonly<Record<string, string>>;
}

/**
 * The label of the header of a group: the name of the field, quiet, the value, and the number of
 * the records as a quiet figure. The cards and the table have the same one; the arrow that
 * collapses is drawn by whoever places the header.
 */
export function GroupHeaderLabel({
	header,
	depth,
	fieldLabels,
	emptyLabels,
}: GroupHeaderLabelProps): React.ReactElement {
	const { t } = useTranslation("collection");

	return (
		<>
			<span className="shrink-0 font-normal text-on-surface-variant text-caption">
				{fieldLabels[header.field] ?? header.field}
			</span>{" "}
			{/* The space is for the name of the header: without it the field and the value would be
			    read as one word. */}
			<span
				className={cn("min-w-0 truncate text-body", depth === 0 ? "font-bold" : "font-semibold")}
			>
				{header.label ?? emptyLabels?.[header.field] ?? t("dataset:ordering.emptyGroup")}
			</span>
			<Count value={header.count} className="font-normal text-body" />
		</>
	);
}
