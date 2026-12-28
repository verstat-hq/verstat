import { useTranslation } from "@verstat/i18n";
import { SegmentedControl, type TableGroupDisplay } from "@verstat/ui";
import { useId, useMemo } from "react";

export interface OrderingGroupDisplaySectionProps {
	value: TableGroupDisplay;
	onChange: (value: TableGroupDisplay) => void;
}

/**
 * Where the label of a group stands, a section of "Table settings": "Two rows", the label over the
 * whole width with the totals under it, or "Group column", a column of its own on the left.
 *
 * Both looks are regular, and the person chooses. The choice lives while the screen is open, as the
 * density does.
 *
 * Only on a wide screen: it does nothing to a list.
 */
export function OrderingGroupDisplaySection({
	value,
	onChange,
}: OrderingGroupDisplaySectionProps): React.ReactElement {
	const { t } = useTranslation("dataset");
	const titleId = useId();
	const items = useMemo(
		() => [
			{ value: "rows", label: t("ordering.groupDisplayRows") },
			{ value: "column", label: t("ordering.groupDisplayColumn") },
		],
		[t],
	);

	return (
		<section
			aria-labelledby={titleId}
			className="flex flex-col gap-2 rounded-control bg-surface-container p-2.5"
		>
			<h3 id={titleId} className="px-1 font-bold text-on-surface text-body">
				{t("ordering.groupDisplay")}
			</h3>
			<SegmentedControl
				items={items}
				itemValue="value"
				itemLabel="label"
				value={value}
				fullWidthItems
				onChange={(next: TableGroupDisplay) => onChange(next)}
			/>
		</section>
	);
}
