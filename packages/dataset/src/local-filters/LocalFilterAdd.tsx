import { useTranslation } from "@verstat/i18n";
import { Button, Popover } from "@verstat/ui";
import { Plus } from "@verstat/ui/icons";
import { useState } from "react";
import { chosenLabelsOf } from "./chosen.js";
import { filterOptionsFor, type LocalFilterItem, type LocalFilterOptions } from "./items.js";
import { LocalFilterList } from "./LocalFilterList.js";
import { LocalFilterPanel } from "./LocalFilterPanel.js";
import type { LocalFilters } from "./use-local-filters.js";

export interface LocalFilterAddProps<TItem> {
	filters: LocalFilters<TItem>;
	/** Every filter, in the order they are declared. */
	items: readonly LocalFilterItem[];
	/** The options of the filters, by the names of the fields. */
	options: LocalFilterOptions;
	/** The records are read for the first time: the filters have no options yet, and say so. */
	isLoading?: boolean;
	/** The button itself, for whoever gives the focus back to it. */
	buttonRef?: React.Ref<HTMLButtonElement>;
}

/** What the popover shows: the list of the filters, or the contents of one of them. */
type View = { kind: "list" } | { kind: "filter"; field: string };

const LIST: View = { kind: "list" };

/**
 * The button "Filter" of a wide screen and its popover: the list of every filter with a search,
 * and, by a press on a filter, its contents in the same popover.
 *
 * **The popover is of one size in both:** nothing moves on the way from the list to the contents.
 * The button stands before the chips, so a new chip appears to the right of it, and doesn't move it
 * together with the popover.
 *
 * A closed popover forgets where it was: the next time it opens with the list.
 */
export function LocalFilterAdd<TItem>({
	filters,
	items,
	options,
	isLoading,
	buttonRef,
}: LocalFilterAddProps<TItem>): React.ReactElement {
	const { t } = useTranslation("dataset");
	const [open, setOpen] = useState(false);
	const [view, setView] = useState<View>(LIST);
	const [returnedFrom, setReturnedFrom] = useState<string | null>(null);

	const current = view.kind === "filter" ? items.find((item) => item.field === view.field) : null;

	const change = (next: boolean): void => {
		setOpen(next);
		setReturnedFrom(null);
		if (!next) setView(LIST);
	};

	const chosenCount = (item: LocalFilterItem): number =>
		chosenLabelsOf(item, filters.values[item.field], filterOptionsFor(options, item.field)).length;

	return (
		<Popover
			open={open}
			onOpenChange={change}
			label={current ? current.label : t("localFilters.addTitle")}
			className="flex h-105 w-80 flex-col"
			trigger={
				<Button
					ref={buttonRef}
					variant="outlined"
					className="border-dashed"
					icon={<Plus aria-hidden className="h-4 w-4" />}
				>
					{t("localFilters.add")}
				</Button>
			}
		>
			{current ? (
				<LocalFilterPanel
					item={current}
					options={options}
					filters={filters}
					onBack={() => {
						setReturnedFrom(current.field);
						setView(LIST);
					}}
					onDone={() => change(false)}
					isLoading={isLoading}
				/>
			) : (
				<div className="flex min-h-0 flex-1 flex-col p-2">
					<LocalFilterList
						items={items}
						layout="inline"
						returnedFrom={returnedFrom}
						isChosen={(item) => filters.values[item.field] !== undefined}
						summaryOf={(item) => {
							const count = chosenCount(item);
							return count > 0 ? t("localFilters.chosenCount", { count }) : "";
						}}
						onOpen={(field) => setView({ kind: "filter", field })}
					/>
				</div>
			)}
		</Popover>
	);
}
