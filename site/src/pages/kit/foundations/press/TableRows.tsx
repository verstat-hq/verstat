import { useTranslation } from "@verstat/i18n";
import { pressable } from "@verstat/ui";
import { useState } from "react";
import { ExampleValue } from "../../../../showcase/ExampleValue";

/** The goods of the table: names of models and numbers, the same in every language. */
const LAPTOPS = [
	{ model: "Lumen Book 14", screen: "14″", cores: 10, weight: "1.3", year: 2026 },
	{ model: "Lumen Book 16", screen: "16″", cores: 14, weight: "1.9", year: 2026 },
	{ model: "Lumen Air 13", screen: "13″", cores: 8, weight: "0.9", year: 2025 },
	{ model: "Lumen Station", screen: "17″", cores: 24, weight: "2.8", year: 2025 },
];

const COLUMNS = ["model", "screen", "cores", "weight", "year"] as const;

const CELL = "whitespace-nowrap px-4 py-3 text-left";
const PINNED = "sticky left-0 z-[1] bg-surface-container-low";

/**
 * Rows of an ordinary `<table>` of a product: the first column is pinned, and on a phone the rest
 * scrolls under it. The answer lies over the whole row, and the columns stay where they are.
 */
export function TableRows(): React.ReactElement {
	const { t } = useTranslation("kitFoundations");
	const [last, setLast] = useState("—");

	return (
		<div className="space-y-3">
			<div className="overflow-x-auto rounded-container border border-outline-variant">
				<table className="w-full text-sm text-on-surface">
					<thead className="text-on-surface-variant text-xs">
						<tr>
							{COLUMNS.map((column, index) => (
								<th key={column} scope="col" className={index === 0 ? `${CELL} ${PINNED}` : CELL}>
									{t(`press.table.${column}`)}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{LAPTOPS.map((laptop) => (
							<tr
								key={laptop.model}
								tabIndex={0}
								className="cursor-pointer border-outline-variant border-t focus-visible:outline-2 focus-visible:outline-primary focus-visible:-outline-offset-2"
								onClick={() => setLast(laptop.model)}
								onKeyDown={(event) => {
									if (event.key !== "Enter" && event.key !== " ") return;
									event.preventDefault();
									setLast(laptop.model);
								}}
								{...pressable("item")}
							>
								{COLUMNS.map((column, index) => (
									<td key={column} className={index === 0 ? `${CELL} ${PINNED}` : CELL}>
										{laptop[column]}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<ExampleValue name={t("press.card.last")} value={last} />
		</div>
	);
}
