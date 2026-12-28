import { useTranslation } from "@verstat/i18n";
import { BottomSheet, Button } from "@verstat/ui";
import { Lock } from "@verstat/ui/icons";
import { GlobalFilterField } from "./GlobalFilterField.js";
import { useApplyBlockReason } from "./use-apply-block-reason.js";
import { useFilterValueText } from "./use-filter-value-text.js";
import type { GlobalFilterEditorProps } from "./view-types.js";

export interface GlobalFilterSheetProps extends GlobalFilterEditorProps {
	open: boolean;
	/** The sheet was closed, by a button, a gesture or a press outside. */
	onClose: () => void;
}

/**
 * The sheet of the global filters, their panel for a narrow screen: the filters as sections one
 * under another, and the two buttons of the draft at the bottom.
 *
 * It only draws: whether the sheet is open is kept by whoever placed it. The summary and the button
 * of the toolbar open it.
 *
 * - **It is a panel of filters, and not the control of one.** A section has a title with the name
 *   of the filter, the mark "changed" and the dates, and the control under it. A period is the same
 *   field as on a wide screen, and its sheet opens over this one.
 * - **A filter fixed by the place** is a plate with a lock, without a control.
 * - **"Apply" can always be pressed.** With nothing changed there is no request, and the sheet just
 *   closes; with changes the button has their number.
 *
 * **Closing it without "Apply" drops the changes.** The summary under the sheet shows what is
 * applied, and a draft that stayed after the closing would be out of sight: the person wouldn't
 * know that something isn't applied.
 */
export function GlobalFilterSheet({
	open,
	onClose,
	items,
	values,
	isReady,
	isFailed,
	changedKeys,
	changeCount,
	canApply,
	onChange,
	onApply,
	onReset,
}: GlobalFilterSheetProps): React.ReactElement {
	const { t } = useTranslation("dataset");
	const valueText = useFilterValueText();
	const hasChanges = changeCount > 0;
	const isBlocked = hasChanges && !canApply;
	const blockReason = useApplyBlockReason({ items, values, isReady, isFailed, canApply });

	const cancel = () => {
		onReset();
		onClose();
	};

	const apply = () => {
		if (hasChanges) onApply();
		onClose();
	};

	return (
		<BottomSheet
			open={open}
			onClose={cancel}
			title={t("globalFilters.sheetTitle")}
			actions={
				<div className="flex items-center gap-2">
					<Button variant="text" size="lg" onClick={cancel}>
						{t("globalFilters.reset")}
					</Button>
					<Button
						size="lg"
						// Without changes the button looks as always: it can be pressed, and closes the sheet.
						fullWidth
						disabled={isBlocked}
						tooltip={isBlocked ? blockReason : undefined}
						onClick={apply}
					>
						{hasChanges
							? t("globalFilters.applyCount", { count: changeCount })
							: t("globalFilters.apply")}
					</Button>
				</div>
			}
		>
			<div className="flex flex-col gap-4">
				<p className="text-caption text-on-surface-variant">{t("globalFilters.sheetHint")}</p>

				{items.map((item) => {
					const { text, detail } = valueText(item, values[item.key]);

					if (item.fixed) {
						return (
							<div
								key={item.key}
								aria-disabled="true"
								className="flex min-h-13 items-center gap-2.5 rounded-container bg-surface-container px-3.5 py-2 text-on-surface"
							>
								<Lock aria-hidden className="h-4 w-4 shrink-0" />
								<span className="font-semibold text-body">
									{item.label}: {text}
								</span>
							</div>
						);
					}

					return (
						<section key={item.key} aria-label={item.label} className="flex flex-col gap-2.5">
							<div className="flex items-baseline gap-2">
								<h3 className="font-semibold text-on-surface-variant text-body">{item.label}</h3>
								{changedKeys.has(item.key) && (
									<span className="font-semibold text-primary text-caption">
										{t("globalFilters.changed")}
									</span>
								)}
								<span className="ml-auto text-caption text-on-surface-variant">{detail}</span>
							</div>
							<GlobalFilterField
								item={item}
								value={values[item.key]}
								onChange={(value) => onChange(item.key, value)}
								onSubmit={isBlocked ? undefined : apply}
								disabled={!isReady}
							/>
						</section>
					);
				})}
			</div>
		</BottomSheet>
	);
}
