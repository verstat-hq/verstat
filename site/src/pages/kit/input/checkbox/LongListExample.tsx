import { useTranslation } from "@verstat/i18n";
import { CheckboxGroup, type CheckboxGroupValue } from "@verstat/ui";
import { ArrowDownAZ, ArrowDownWideNarrow } from "@verstat/ui/icons";
import { useMemo, useState } from "react";

/** How many repairs came from each country, by its code: the names are the browser's, in any language. */
const REPAIRS: Readonly<Record<string, number>> = {
	AT: 12,
	BE: 7,
	CZ: 41,
	DE: 128,
	DK: 7,
	ES: 23,
	FI: 4,
	FR: 64,
	IT: 38,
	NL: 19,
	NO: 0,
	PL: 86,
	PT: 5,
	SE: 11,
	SK: 27,
};

type CountryOrder = "name" | "count";

/** A list of many options: a search over it, and a button that chooses the order. */
export function LongListExample(): React.ReactElement {
	const { t, i18n } = useTranslation("kitInput");
	const [value, setValue] = useState<CheckboxGroupValue[]>(["PL"]);
	const [order, setOrder] = useState<CountryOrder>("name");

	const countries = useMemo(() => {
		const names = new Intl.DisplayNames(i18n.language, { type: "region" });
		const { compare } = new Intl.Collator(i18n.language);
		return Object.entries(REPAIRS)
			.map(([code, count]) => ({ code, name: names.of(code) ?? code, count }))
			.sort((a, b) => (order === "count" ? b.count - a.count : 0) || compare(a.name, b.name));
	}, [i18n.language, order]);

	return (
		<CheckboxGroup
			label={t("checkboxGroup.long.label")}
			items={countries}
			itemValue="code"
			itemLabel="name"
			itemCount="count"
			value={value}
			onChange={setValue}
			searchable="auto"
			searchPlaceholder={t("checkboxGroup.long.search")}
			orders={[
				{ value: "name", label: t("checkboxGroup.long.byName"), icon: ArrowDownAZ },
				{
					value: "count",
					label: t("checkboxGroup.long.byCount"),
					icon: ArrowDownWideNarrow,
				},
			]}
			order={order}
			onOrderChange={(next) => setOrder(next as CountryOrder)}
		/>
	);
}
