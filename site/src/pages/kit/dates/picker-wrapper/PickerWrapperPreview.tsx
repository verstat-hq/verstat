import { useTranslation } from "@verstat/i18n";
import { Input, PickerWrapper, RadioGroup } from "@verstat/ui";
import { ChevronDown } from "@verstat/ui/icons";
import type { DraftValue } from "../hooks/use-draft-value";
import type { SlotOption } from "./slot-option";

export interface PickerWrapperPreviewProps {
	/** The values of the settings of the showcase. */
	settings: Record<string, unknown>;
	/** The panel, the value and the draft: they live on the page, and the block of the value shows them. */
	picker: DraftValue<string | null>;
	/** The options in the panel. */
	options: SlotOption[];
}

/**
 * The wrapper of the showcase: the trigger field, the panel and the list of options in it.
 *
 * `PickerWrapper` holds no value: the choice gathers in a draft and is taken on "Apply". Without
 * `onApply` there is no button, and an option is taken at once on a press.
 */
export function PickerWrapperPreview({
	settings,
	picker,
	options,
}: PickerWrapperPreviewProps): React.ReactElement {
	const { t } = useTranslation("kitDates");
	const withApply = Boolean(settings.onApply);
	const withRevert = Boolean(settings.onRevert);
	const disabled = Boolean(settings.disabled);
	const selected = options.find((option) => option.id === picker.value);

	function choose(next: string | null): void {
		if (withApply) {
			picker.setDraft(next);
			return;
		}
		picker.commit(next);
		picker.setOpen(false);
	}

	return (
		<div className="w-full max-w-xs">
			<PickerWrapper
				open={picker.open}
				onOpenChange={picker.setOpen}
				title={settings.title ? String(settings.title) : undefined}
				applyLabel={settings.applyLabel ? String(settings.applyLabel) : undefined}
				revertLabel={settings.revertLabel ? String(settings.revertLabel) : undefined}
				onApply={withApply ? picker.apply : undefined}
				onRevert={withRevert ? picker.revert : undefined}
				applyDisabled={Boolean(settings.applyDisabled)}
				disabled={disabled}
				trigger={
					// The wrapper leads the opening itself: the trigger needs no onClick of its own.
					// `disabled` stands on the trigger too: the wrapper keeps the panel closed, and how
					// a disabled trigger looks is the trigger's own business.
					<Input
						readOnly
						inputMode="none"
						disabled={disabled}
						value={selected?.label ?? ""}
						placeholder={t("pickerWrapper.sample.placeholder")}
						aria-label={t("pickerWrapper.sample.title")}
						trailingIcon={<ChevronDown className="h-4 w-4 text-on-surface-variant" />}
						className="cursor-pointer select-none"
					/>
				}
			>
				<div className="min-w-56">
					<RadioGroup
						items={options}
						itemValue="id"
						itemLabel="label"
						value={picker.draft}
						onChange={(next) => choose(next === null ? null : String(next))}
					/>
				</div>
			</PickerWrapper>
		</div>
	);
}
