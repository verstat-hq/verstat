import { useTranslation } from "@verstat/i18n";
import { Button, IconButton } from "@verstat/ui";
import { ArrowLeft } from "@verstat/ui/icons";
import { useEffect, useRef } from "react";
import { filterOptionsFor, type LocalFilterItem, type LocalFilterOptions } from "./items.js";
import { LocalFilterField } from "./LocalFilterField.js";
import type { LocalFilters } from "./use-local-filters.js";

export interface LocalFilterPanelProps<TItem> {
	/** The filter whose contents are shown. */
	item: LocalFilterItem;
	/** The options of the filters, by the names of the fields. */
	options: LocalFilterOptions;
	/** The state: the value is taken from here, and the choice goes back here. */
	filters: LocalFilters<TItem>;
	/** Go back to the list of the filters. Without it there is no arrow "back". */
	onBack?: () => void;
	/** "Done" was pressed: close the panel. */
	onDone: () => void;
	/** The records are read for the first time: the filters have no options yet, and say so. */
	isLoading?: boolean;
}

/**
 * The contents of one filter in a popover of a wide screen: a title, the place for the component,
 * "Clear" and "Done".
 *
 * The frame draws everything but the choice itself: that is a component of the kit put in the
 * middle, `LocalFilterField`. There may be hundreds of options, so the middle scrolls, and the
 * title and the buttons stay, together with the search over the options.
 *
 * **There is no draft:** a choice applies at once, and "Done" only closes, so it is a quiet button:
 * nothing waits for it. "Clear" takes the whole filter off.
 *
 * The arrow "back" is there when the panel was opened from the list of the filters; the panel of a
 * chip has nowhere to go back to.
 */
export function LocalFilterPanel<TItem>({
	item,
	options,
	filters,
	onBack,
	onDone,
	isLoading,
}: LocalFilterPanelProps<TItem>): React.ReactElement {
	const { t } = useTranslation("dataset");
	const value = filters.values[item.field];

	// The panel takes the place of the list, and the line pressed in it vanishes together with the
	// focus. Where there is a search, the focus goes into it, as in the list before: a person goes on
	// typing. Otherwise to the panel itself: the next Tab leads to its first button, and not to the top
	// of the page. It doesn't go to the button at once, since the tooltip of the button would pop up by
	// itself.
	const panel = useRef<HTMLDivElement>(null);
	const isFromList = onBack !== undefined;
	useEffect(() => {
		if (!isFromList) return;
		const search = panel.current?.querySelector<HTMLElement>('input[inputmode="search"]');
		(search ?? panel.current)?.focus();
	}, [isFromList]);

	return (
		// biome-ignore lint/a11y/useSemanticElements: Chrome doesn't shrink the middle of a `<fieldset>` whose height comes from `max-height`, and the buttons go under the edge of the panel
		<div
			ref={panel}
			role="group"
			tabIndex={-1}
			aria-label={item.label}
			className="flex min-h-0 min-w-0 flex-1 flex-col outline-none"
		>
			<div className="flex min-h-10 items-center gap-1 px-1.5 pt-1.5">
				{onBack && (
					<IconButton
						size="sm"
						label={t("localFilters.backToList")}
						icon={ArrowLeft}
						onClick={onBack}
					/>
				)}
				<h2 className={onBack ? "font-bold text-body" : "px-2 font-bold text-body"}>
					{item.label}
				</h2>
			</div>

			<div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-2 py-1.5">
				<LocalFilterField
					item={item}
					options={filterOptionsFor(options, item.field)}
					value={value}
					onChange={(next) => filters.setValue(item.field, next)}
					order={filters.orders[item.field]}
					onOrderChange={(order) => filters.setOrder(item.field, order)}
					isLoading={isLoading}
				/>
			</div>

			<div className="flex justify-between gap-2 border-outline-variant border-t px-2 py-2">
				<Button
					variant="text"
					size="sm"
					disabled={value === undefined}
					onClick={() => filters.setValue(item.field, null)}
				>
					{t("localFilters.clear")}
				</Button>
				<Button variant="text" size="sm" onClick={onDone}>
					{t("localFilters.done")}
				</Button>
			</div>
		</div>
	);
}
