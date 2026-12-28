import { useTranslation } from "@verstat/i18n";
import { SegmentedControl, useDragOrder } from "@verstat/ui";
import { useId, useMemo, useRef } from "react";
import { useKeptFocus } from "../use-kept-focus.js";
import type { SortFieldItem } from "./items.js";
import { OrderingAdd } from "./OrderingAdd.js";
import { OrderingRow, removeButtonOf } from "./OrderingRow.js";
import { oppositeOf } from "./sort.js";
import type { SortDirection, SortKey } from "./types.js";

export interface OrderingSortSectionProps {
	/** The keys of the sorting by their priority. */
	sorts: readonly SortKey[];
	onChange: (sorts: readonly SortKey[]) => void;
	/** The fields that can be sorted by. */
	items: readonly SortFieldItem[];
}

/**
 * The section "Sorting" of the panel: the keys by their priority, each with a choice of the
 * direction in the words of its field. The direction the field starts with stands first.
 *
 * The last key can be taken off too: then there is "No sorting", and the records are in the order
 * they came in.
 */
export function OrderingSortSection({
	sorts,
	onChange,
	items,
}: OrderingSortSectionProps): React.ReactElement {
	const { t } = useTranslation("dataset");
	const titleId = useId();

	const rows = useMemo(() => sorts.map((key) => ({ id: key.field, key })), [sorts]);
	const drag = useDragOrder(rows, (ids) =>
		onChange(ids.map((id) => rows.find((row) => row.id === id)?.key).filter(isKey)),
	);

	const addButton = useRef<HTMLButtonElement>(null);
	const keptFocus = useKeptFocus({
		keys: sorts.map((key) => key.field),
		targetOf: removeButtonOf,
		fallback: addButton,
	});

	const itemOf = (field: string): SortFieldItem | undefined =>
		items.find((item) => item.field === field);

	const left = items.filter((item) => !sorts.some((key) => key.field === item.field));
	// With the last field added the button goes away: the focus goes to the new line.
	const keepFocusOnAdd = (field: string): void => {
		if (left.length === 1) keptFocus.focusWhenAdded(field);
	};

	return (
		<section
			aria-labelledby={titleId}
			className="flex flex-col gap-0.5 rounded-control bg-surface-container p-2.5"
		>
			<h3 id={titleId} className="px-1 pb-1.5 font-bold text-on-surface text-body">
				{t("ordering.sorting")}
			</h3>

			{sorts.length === 0 ? (
				<p className="px-1 pb-1.5 text-on-surface-variant text-body">{t("ordering.noSorting")}</p>
			) : (
				<ul className="flex flex-col">
					{drag.items.map(({ key }, index) => {
						const item = itemOf(key.field);
						if (!item) return null;
						const focusProps = keptFocus.itemProps(key.field);
						const second = oppositeOf(item.first);

						return (
							<OrderingRow
								key={key.field}
								number={index + 1}
								label={item.label}
								movable={drag.items.length > 1}
								dragging={drag.draggingId === key.field}
								rowRef={(element) => {
									drag.rowRef(key.field)(element);
									focusProps.ref(element);
								}}
								onFocus={focusProps.onFocus}
								onBlur={focusProps.onBlur}
								handleProps={drag.handleProps(key.field)}
								handleLabel={t("ordering.drag", { label: item.label })}
								removeLabel={t("ordering.removeSort", { label: item.label })}
								onRemove={() => onChange(sorts.filter((other) => other.field !== key.field))}
							>
								<fieldset
									aria-label={t("ordering.direction", { label: item.label })}
									className="min-w-0"
								>
									<SegmentedControl
										size="sm"
										fullWidthItems
										items={[
											{ value: item.first, label: item.words[item.first] },
											{ value: second, label: item.words[second] },
										]}
										value={key.direction}
										onChange={(direction: SortDirection | null) => {
											if (!direction) return;
											onChange(
												sorts.map((other) =>
													other.field === key.field ? { field: other.field, direction } : other,
												),
											);
										}}
									/>
								</fieldset>
							</OrderingRow>
						);
					})}
				</ul>
			)}

			<OrderingAdd
				label={t("ordering.addSortField")}
				listLabel={t("ordering.sortFieldChoice")}
				options={left}
				onAdd={(field) => {
					const item = itemOf(field);
					if (item) onChange([...sorts, { field, direction: item.first }]);
					keepFocusOnAdd(field);
				}}
				buttonRef={addButton}
			/>
		</section>
	);
}

function isKey(key: SortKey | undefined): key is SortKey {
	return key !== undefined;
}
