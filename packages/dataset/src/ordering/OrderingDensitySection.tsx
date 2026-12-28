import { useTranslation } from "@verstat/i18n";
import { SegmentedControl, type TableDensity } from "@verstat/ui";
import { useId, useMemo } from "react";

export interface OrderingDensitySectionProps {
	density: TableDensity;
	onChange: (density: TableDensity) => void;
}

/**
 * The density of the table, a section of "Table settings": "Standard" and "Compact" as segments.
 *
 * Only on a wide screen: the density does nothing to a list.
 */
export function OrderingDensitySection({
	density,
	onChange,
}: OrderingDensitySectionProps): React.ReactElement {
	const { t } = useTranslation("dataset");
	const titleId = useId();
	const items = useMemo(
		() => [
			{ value: "standard", label: t("ordering.densityStandard") },
			{ value: "compact", label: t("ordering.densityCompact") },
		],
		[t],
	);

	return (
		<section
			aria-labelledby={titleId}
			className="flex flex-col gap-2 rounded-control bg-surface-container p-2.5"
		>
			<h3 id={titleId} className="px-1 font-bold text-on-surface text-body">
				{t("ordering.density")}
			</h3>
			<SegmentedControl
				items={items}
				itemValue="value"
				itemLabel="label"
				value={density}
				fullWidthItems
				onChange={(value: TableDensity) => onChange(value)}
			/>
		</section>
	);
}
