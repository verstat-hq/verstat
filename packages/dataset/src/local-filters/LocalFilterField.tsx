import { useTranslation } from "@verstat/i18n";
import { CheckboxGroup, countInRange, RangeSlider, SegmentedControl, Select } from "@verstat/ui";
import { ArrowDownAZ, ArrowDownWideNarrow } from "@verstat/ui/icons";
import { useMemo } from "react";
import { LinesSkeleton } from "../screen-state/LinesSkeleton.js";
import {
	anyOfValueOf,
	booleanValueOf,
	distributionOf,
	rangeValueOf,
	selectedAnswerOf,
	selectedKeysOf,
	selectedRangeOf,
} from "./choice-value.js";
import type { LocalFilterItem } from "./items.js";
import { orderedOptionsOf } from "./option-order.js";
import {
	LocalFilterControl,
	type LocalFilterOption,
	type LocalFilterOrder,
	LocalFilterType,
} from "./types/define.js";
import type { RangeFilterSettings } from "./types/range.js";
import type { LocalFilterValue } from "./types/registry.js";

const NO_NUMBERS: number[] = [];

/**
 * What is needed to show the contents of one local filter.
 *
 * The filter, its options and its value come apart: the first never changes, the options change
 * with the data, and the value by the choice of the person.
 */
export interface LocalFilterFieldProps {
	/**
	 * Which filter it is: the field, the label, the type, the control. It doesn't depend on the data.
	 */
	item: LocalFilterItem;
	/** The options of this filter, out of what was read. They change together with the data. */
	options: readonly LocalFilterOption[];
	/** The value of the filter. `undefined`, it is off. */
	value: LocalFilterValue | undefined;
	/** The new value; `null` takes the filter off. */
	onChange: (value: LocalFilterValue | null) => void;
	/** The order of the options that the person has chosen, `orders` of `useLocalFilters`. */
	order?: LocalFilterOrder;
	/**
	 * Another order was chosen. Without it there is no button, and the options stay in the order the
	 * filter starts with.
	 */
	onOrderChange?: (order: LocalFilterOrder) => void;
	/** The records are still read: there are no options since it is too early to gather them. */
	isLoading?: boolean;
}

/**
 * The contents of one local filter: the component of the kit that its description names.
 *
 * **The filters have no components of their own,** only the ready ones of `@verstat/ui`. The frame
 * of the filters draws everything around, the popover, the sheet, the title, "Clear" and "Done",
 * and puts a component here. This holds only how each component is called; the translation between
 * the value of a filter and what a component takes lies beside it, in `choice-value.ts`.
 *
 * Which component it is was decided before: the declaration of the filter names it, or it is the
 * default one of the type.
 *
 * The component has no label: the filter is named by the frame, by the title of the popover or of
 * the sheet.
 *
 * **The number beside an option is drawn by the component of the kit itself,** in one quiet way for
 * all: only the name of the field with the number goes here, `itemCount`. How many records an
 * option has was counted by the engine.
 */
export function LocalFilterField({
	item,
	options: given,
	value,
	onChange,
	order: chosenOrder,
	onOrderChange,
	isLoading = false,
}: LocalFilterFieldProps): React.ReactElement {
	const { t } = useTranslation("dataset");
	const order = item.order && (chosenOrder ?? item.order);
	const options = useMemo(() => orderedOptionsOf(given, order), [given, order]);
	const orders = useMemo(
		() => [
			{ value: "label", label: t("localFilters.byLabel"), icon: ArrowDownAZ },
			{ value: "count", label: t("localFilters.byCount"), icon: ArrowDownWideNarrow },
		],
		[t],
	);
	// The components of the kit take a list that may be changed, and the options come only to be
	// read.
	const items = options as LocalFilterOption[] & Record<string, unknown>[];
	// Only a range has a distribution: at every narrowing, by the numbers counted anew.
	const distribution = useMemo(
		() => (item.type === LocalFilterType.Range ? distributionOf(options) : NO_NUMBERS),
		[item.type, options],
	);

	// There is nothing to choose from: the records are being read, or there are none. An empty place
	// would read as something that didn't load, so it is a skeleton or words.
	if (options.length === 0) {
		if (isLoading) return <LinesSkeleton count={4} className="p-2" />;
		return (
			<p className="px-2 py-1.5 text-body text-on-surface-variant">{t("localFilters.noOptions")}</p>
		);
	}

	switch (item.control) {
		// The slider of a range: its scale goes from the least to the greatest number that occurs. The
		// options go up and don't vanish at zero, so the scale doesn't jump by the other filters. The
		// histogram and "N left" go by the numbers beside the options now, without the filter's own
		// bounds.
		case LocalFilterControl.RangeSlider: {
			const settings = (item.settings ?? {}) as RangeFilterSettings;
			const range = selectedRangeOf(value);
			const min = Number(options[0]!.key);
			const max = Number(options[options.length - 1]!.key);
			return (
				<div className="flex flex-col gap-2">
					<RangeSlider
						aria-label={item.label}
						value={range}
						onChange={(next) => onChange(rangeValueOf(next))}
						min={min}
						max={max}
						scale={settings.scale}
						presets={settings.presets?.map((bound) => ({
							label: t("localFilters.rangeOver", { value: bound }),
							value: [bound, null] as const,
						}))}
						distribution={distribution}
					/>
					<p className="text-on-surface-variant text-body tabular-nums">
						{t("localFilters.rangeLeft", {
							left: countInRange(distribution, range),
							total: distribution.length,
						})}
					</p>
				</div>
			);
		}

		// The checkboxes, "any of": every option is seen at once, and past ten of them there is a search,
		// with the choice of the order beside it. The last mark taken off takes the filter off.
		case LocalFilterControl.CheckboxGroup:
			return (
				<CheckboxGroup
					items={items}
					itemValue="key"
					itemLabel="label"
					itemDescription="description"
					itemCount="count"
					value={selectedKeysOf(value)}
					onChange={(keys) => onChange(anyOfValueOf(keys))}
					searchable="auto"
					orders={order && onOrderChange ? orders : undefined}
					order={order}
					onOrderChange={(next) => onOrderChange?.(next as LocalFilterOrder)}
				/>
			);

		// The segments, yes or no: two answers as buttons in a row. A press on the chosen answer takes
		// it off, and the filter with it.
		case LocalFilterControl.SegmentedControl:
			return (
				<SegmentedControl
					items={items}
					itemValue="key"
					itemLabel="label"
					itemCount="count"
					value={selectedAnswerOf(value)}
					clearable
					fullWidthItems
					onChange={(answer: string | number | null) => onChange(booleanValueOf(answer))}
				/>
			);

		// The select, for both types: several options of "any of", one answer of yes or no. A cleared
		// select takes the filter off.
		case LocalFilterControl.Select:
			return item.type === LocalFilterType.AnyOf ? (
				<Select
					placeholder={item.label}
					items={items}
					itemValue="key"
					itemLabel="label"
					itemCaption="description"
					itemCount="count"
					multiple
					value={selectedKeysOf(value)}
					clearable
					onChange={(keys: string[] | null) => onChange(anyOfValueOf(keys))}
				/>
			) : (
				<Select
					placeholder={item.label}
					items={items}
					itemValue="key"
					itemLabel="label"
					itemCount="count"
					value={selectedAnswerOf(value)}
					clearable
					searchable={false}
					onChange={(answer: string | null) => onChange(booleanValueOf(answer))}
				/>
			);
	}
}
