import { useTranslation } from "@verstat/i18n";
import { Chip, ChipRow, isOpenRange, useDateTimeRangeText } from "@verstat/ui";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import { patchParams } from "../route";
import { countFilters, type Filters, NO_FILTERS } from "./filters";

interface Chosen {
	key: "masters" | "payment" | "sum" | "period" | "warranty";
	value: string;
}

/** The filters that are on, a chip each: a press opens the panel, the cross takes the filter off. */
export function FilterChips({
	filters,
	onChange,
}: {
	filters: Filters;
	onChange: (change: Partial<Filters>) => void;
}): React.ReactElement | null {
	const { t } = useTranslation("orders");
	const { master } = useWorkshop();
	const texts = useTexts();
	const rangeText = useDateTimeRangeText();

	if (countFilters(filters) === 0) return null;

	const [from, to] = filters.sum;
	const chosen: (Chosen | false)[] = [
		filters.period !== null && { key: "period", value: rangeText(filters.period) },
		filters.masters.length > 0 && {
			key: "masters",
			value: filters.masters.map((id) => texts.master(master(id))).join(", "),
		},
		!isOpenRange(filters.sum) && {
			key: "sum",
			value:
				from === null
					? t("sumTo", { to: texts.sum(to ?? 0) })
					: to === null
						? t("sumFrom", { from: texts.sum(from) })
						: `${texts.sum(from)} – ${texts.sum(to)}`,
		},
		filters.payment !== "any" && { key: "payment", value: t(`payment.${filters.payment}`) },
		filters.warranty && { key: "warranty", value: t("yes") },
	];

	return (
		<ChipRow aria-label={t("chosenFilters")}>
			{chosen
				.filter((item) => item !== false)
				.map(({ key, value }) => {
					const label = t(`filter.${key}`);
					return (
						<Chip
							key={key}
							label={label}
							value={value}
							onClick={() => patchParams({ filters: "1" })}
							onRemove={() => onChange({ [key]: NO_FILTERS[key] })}
							removeLabel={t("removeFilter", { label })}
						/>
					);
				})}
		</ChipRow>
	);
}
