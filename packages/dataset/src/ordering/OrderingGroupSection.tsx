import { useTranslation } from "@verstat/i18n";
import { SegmentedControl, useDragOrder } from "@verstat/ui";
import { useId, useMemo, useRef } from "react";
import { useKeptFocus } from "../use-kept-focus.js";
import type { GroupFieldItem } from "./items.js";
import { OrderingAdd } from "./OrderingAdd.js";
import { OrderingRow, removeButtonOf } from "./OrderingRow.js";
import { type GroupLevel, GroupMode } from "./types.js";

export interface OrderingGroupSectionProps {
	/** The levels: the first is the top. */
	levels: readonly GroupLevel[];
	onChange: (levels: readonly GroupLevel[]) => void;
	/** The fields that can be grouped by. */
	items: readonly GroupFieldItem[];
}

/**
 * The section "Grouping" of the panel: the levels in their order, the first is the top. A level by
 * a list of links has a choice of the mode: a record in each of its groups, or one group for a
 * combination. A new level comes last, in the mode "each separately".
 */
export function OrderingGroupSection({
	levels,
	onChange,
	items,
}: OrderingGroupSectionProps): React.ReactElement {
	const { t } = useTranslation("dataset");
	const titleId = useId();

	const rows = useMemo(() => levels.map((level) => ({ id: level.field, level })), [levels]);
	const drag = useDragOrder(rows, (ids) =>
		onChange(ids.map((id) => rows.find((row) => row.id === id)?.level).filter(isLevel)),
	);

	const addButton = useRef<HTMLButtonElement>(null);
	const keptFocus = useKeptFocus({
		keys: levels.map((level) => level.field),
		targetOf: removeButtonOf,
		fallback: addButton,
	});

	const itemOf = (field: string): GroupFieldItem | undefined =>
		items.find((item) => item.field === field);

	const modes = [
		{ value: GroupMode.Each, label: t("ordering.modeEach") },
		{ value: GroupMode.Combined, label: t("ordering.modeCombined") },
	];

	const left = items.filter((item) => !levels.some((level) => level.field === item.field));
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
				{t("ordering.grouping")}
			</h3>

			{levels.length === 0 ? (
				<p className="px-1 pb-1.5 text-on-surface-variant text-body">{t("ordering.noGrouping")}</p>
			) : (
				<ul className="flex flex-col">
					{drag.items.map(({ level }, index) => {
						const item = itemOf(level.field);
						if (!item) return null;
						const focusProps = keptFocus.itemProps(level.field);

						return (
							<OrderingRow
								key={level.field}
								number={index + 1}
								label={item.label}
								movable={drag.items.length > 1}
								dragging={drag.draggingId === level.field}
								rowRef={(element) => {
									drag.rowRef(level.field)(element);
									focusProps.ref(element);
								}}
								onFocus={focusProps.onFocus}
								onBlur={focusProps.onBlur}
								handleProps={drag.handleProps(level.field)}
								handleLabel={t("ordering.drag", { label: item.label })}
								removeLabel={t("ordering.removeLevel", { label: item.label })}
								onRemove={() => onChange(levels.filter((other) => other.field !== level.field))}
							>
								{item.multi ? (
									<fieldset
										aria-label={t("ordering.arrayMode", { label: item.label })}
										className="min-w-0"
									>
										<SegmentedControl
											size="sm"
											fullWidthItems
											items={modes}
											value={level.mode}
											onChange={(mode: GroupMode | null) => {
												if (!mode) return;
												onChange(
													levels.map((other) =>
														other.field === level.field ? { field: other.field, mode } : other,
													),
												);
											}}
										/>
									</fieldset>
								) : null}
							</OrderingRow>
						);
					})}
				</ul>
			)}

			<OrderingAdd
				label={t("ordering.addGroupLevel")}
				listLabel={t("ordering.groupFieldChoice")}
				options={left}
				onAdd={(field) => {
					onChange([...levels, { field, mode: GroupMode.Each }]);
					keepFocusOnAdd(field);
				}}
				buttonRef={addButton}
			/>
		</section>
	);
}

function isLevel(level: GroupLevel | undefined): level is GroupLevel {
	return level !== undefined;
}
