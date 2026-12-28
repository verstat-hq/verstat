import { useTranslation } from "@verstat/i18n";
import { Button, cn } from "@verstat/ui";
import { Database, Loader2, Lock } from "@verstat/ui/icons";
import { useRef } from "react";
import { GlobalFilterField } from "./GlobalFilterField.js";
import { useApplyBlockReason } from "./use-apply-block-reason.js";
import { useFilterValueText } from "./use-filter-value-text.js";
import { useStripFits } from "./use-strip-fits.js";
import type { GlobalFilterEditorProps } from "./view-types.js";

export interface GlobalFilterPanelProps extends GlobalFilterEditorProps {
	/** The records are being read by the applied values. */
	isLoading: boolean;
}

/**
 * The panel of the global filters, for a wide screen: the strip "Loaded" with the controls of the
 * filters.
 *
 * It only draws. What to show and whether it can be applied comes by the props, and where a press
 * goes is decided by whoever placed the panel, who also chooses between the panel and the summary
 * with a sheet.
 *
 * - **The strip has a background of its own,** so it is seen apart from the line of the local
 *   filters: here is what was loaded from the server, and there what is shown of it.
 * - **The buttons of the draft appear only with the first change,** and stand after the controls;
 *   "Apply" has the number of the changed filters. Their room is always kept, and the controls give
 *   way for it, from 320 to 224 px: a change moves neither the strip nor the records under it. When
 *   there is no room for all in one row, the buttons go to the title and the controls under them, or
 *   the row kept for the buttons alone would stand empty.
 * - **A changed filter has a dashed outline:** before it is applied one sees what exactly will go
 *   into the request.
 * - **A filter fixed by the place** isn't a control but a plate with a lock.
 * - **The state of the reading is on the right,** in the room of the buttons: the screen isn't
 *   blocked while it reads. While the buttons are there, it is the icon of the strip that turns.
 */
export function GlobalFilterPanel({
	items,
	values,
	isReady,
	isFailed = false,
	isLoading,
	changedKeys,
	changeCount,
	canApply,
	onChange,
	onApply,
	onReset,
}: GlobalFilterPanelProps): React.ReactElement {
	const { t } = useTranslation("dataset");
	const valueText = useFilterValueText();
	const blockReason = useApplyBlockReason({ items, values, isReady, isFailed, canApply });
	const isBusy = isLoading || (!isReady && !isFailed);
	const hasChanges = changeCount > 0;
	const { stripRef, isOneRow } = useStripFits(items);

	// The buttons go away with the draft they end, and would take the focus along. It goes to the
	// filter that was changed, and not into its control: the next Tab leads there, and a tablet
	// doesn't raise its keyboard.
	const fields = useRef(new Map<string, HTMLElement>());
	const endDraft = (end: () => void): void => {
		const changed = items.find((item) => changedKeys.has(item.key));
		end();
		if (changed) fields.current.get(changed.key)?.focus();
	};

	return (
		<fieldset
			ref={stripRef}
			aria-label={t("globalFilters.label")}
			// A quiet tone of its own, and not the color of an action: the strip says "this is loaded",
			// and not "press here".
			className="flex min-w-0 flex-wrap items-end gap-x-3 gap-y-2 rounded-container bg-tertiary-container/50 py-2 pr-3 pl-3.5 text-on-tertiary-container"
		>
			<span
				data-strip="title"
				className="flex h-control shrink-0 items-center gap-1.5 font-semibold text-caption"
			>
				{isBusy && hasChanges ? (
					<Loader2 aria-hidden className="h-4 w-4 animate-spin" />
				) : (
					<Database aria-hidden className="h-4 w-4" />
				)}
				{t("globalFilters.title")}
			</span>

			<div
				className={
					isOneRow
						? "contents"
						: "order-last flex min-w-0 basis-full flex-wrap items-end gap-x-3 gap-y-2"
				}
			>
				{items.map((item) => {
					if (item.fixed) {
						const { text } = valueText(item, values[item.key]);

						return (
							<div
								key={item.key}
								data-strip="plate"
								className="flex h-control shrink-0 items-center"
							>
								<span
									aria-disabled="true"
									className="inline-flex h-control-sm items-center gap-1.5 rounded-control bg-surface px-2.5 text-caption text-on-surface"
								>
									<Lock aria-hidden className="h-3.5 w-3.5" />
									<span className="text-on-surface-variant">{item.label}</span>
									<span className="font-semibold">{text}</span>
								</span>
							</div>
						);
					}

					return (
						// `min-w-0` is needed: a `fieldset` has `min-width: min-content` of the browser, and
						// without it the field stretched by the text of what is chosen, and five options led it
						// over the edge of the strip.
						<fieldset
							key={item.key}
							data-strip="field"
							ref={(element) => {
								if (element) fields.current.set(item.key, element);
								else fields.current.delete(item.key);
							}}
							tabIndex={-1}
							aria-label={item.label}
							className="flex min-w-0 max-w-80 shrink-0 grow basis-56 flex-col gap-1 outline-none"
						>
							<span className="font-medium text-caption">{item.label}</span>
							<div
								className={cn(
									"rounded-control",
									changedKeys.has(item.key) &&
										"outline-dashed outline-1 outline-primary outline-offset-2",
								)}
							>
								<GlobalFilterField
									item={item}
									value={values[item.key]}
									onChange={(value) => onChange(item.key, value)}
									onSubmit={canApply ? onApply : undefined}
									disabled={!isReady}
								/>
							</div>
						</fieldset>
					);
				})}
			</div>

			{/* The buttons and the state of the reading have one place, as wide as the buttons are, whether
			    they are seen or not. */}
			<div data-strip="buttons" className="ml-auto grid h-control shrink-0 items-center">
				<div
					aria-hidden={!hasChanges}
					className={cn(
						"col-start-1 row-start-1 flex items-center gap-1",
						!hasChanges && "invisible",
					)}
				>
					<Button
						size="sm"
						// A page has one filled button, its main action, which stands beside the title.
						variant="tonal"
						onClick={() => endDraft(onApply)}
						disabled={!canApply}
						tooltip={blockReason}
						aria-label={t("globalFilters.applyChanges", { count: changeCount })}
					>
						{t("globalFilters.apply")}
						<span
							aria-hidden
							className="inline-flex h-5 min-w-5 items-center justify-center rounded-pill bg-on-secondary-container/15 px-1.5 font-semibold text-counter"
						>
							{Math.max(1, changeCount)}
						</span>
					</Button>
					<Button size="sm" variant="text" onClick={() => endDraft(onReset)}>
						{t("globalFilters.reset")}
					</Button>
				</div>
				<span className="col-start-1 row-start-1 flex items-center justify-end gap-2 text-caption">
					{isBusy && !hasChanges && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />}
					<span role="status" className={cn(hasChanges && "sr-only")}>
						{isBusy ? t("globalFilters.loading") : ""}
					</span>
				</span>
			</div>
		</fieldset>
	);
}
