import { useTranslation } from "@verstat/i18n";
import { CalendarGrid, Input, PickerWrapper, useDateFormatter } from "@verstat/ui";
import { Calendar } from "@verstat/ui/icons";
import { toPlainDate } from "@verstat/values";
import { ExampleValue } from "../../../../showcase/ExampleValue";
import { toDayString } from "../calendar-grid/calendar-days";
import { useDraftValue } from "../hooks/use-draft-value";

/**
 * A date picker of one's own, of the same three parts as `DatePicker`: a read-only field as the
 * trigger, `PickerWrapper` as the panel with the actions, and `CalendarGrid` as its content. The
 * grid works with `Date`; what goes out is a `PlainDate`.
 */
export function OwnDatePickerExample(): React.ReactElement {
	const { t } = useTranslation("kitDates");
	const formatter = useDateFormatter();
	const picker = useDraftValue<Date | undefined>(undefined);
	const value = picker.value ? toPlainDate(toDayString(picker.value)) : null;

	return (
		<div className="w-full max-w-xs space-y-2">
			<PickerWrapper
				open={picker.open}
				onOpenChange={picker.setOpen}
				title={t("pickerWrapper.own.field")}
				onApply={picker.apply}
				onRevert={picker.revert}
				// With no day chosen there is nothing to apply.
				applyDisabled={!picker.draft}
				trigger={
					<Input
						readOnly
						inputMode="none"
						value={value ? formatter.formatDate(value) : ""}
						placeholder={t("pickerWrapper.own.placeholder")}
						aria-label={t("pickerWrapper.own.field")}
						leadingIcon={<Calendar className="h-4 w-4 text-on-surface-variant" />}
						className="cursor-pointer select-none"
					/>
				}
			>
				<CalendarGrid
					mode="single"
					selected={picker.draft}
					// The panel mounts on every opening: the month is taken from the draft.
					defaultMonth={picker.draft}
					onSelect={(day: Date | undefined) => picker.setDraft(day)}
				/>
			</PickerWrapper>
			<ExampleValue name="value" value={value} />
		</div>
	);
}
