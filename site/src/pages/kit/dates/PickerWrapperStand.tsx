import { useTranslation } from "@verstat/i18n";
import { useMemo } from "react";
import { InlineText } from "../../../article/InlineText";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { StandNotes } from "../../../showcase/StandNotes";
import { useDraftValue } from "./hooks/use-draft-value";
import { OwnDatePickerExample } from "./picker-wrapper/OwnDatePickerExample";
import { PickerWrapperPreview } from "./picker-wrapper/PickerWrapperPreview";
import type { SlotOption } from "./picker-wrapper/slot-option";

export default function PickerWrapperStand(): React.ReactElement {
	const { t } = useTranslation("kitDates");
	const picker = useDraftValue<string | null>("morning");

	const options = useMemo<SlotOption[]>(
		() => [
			{ id: "morning", label: t("pickerWrapper.slots.morning") },
			{ id: "afternoon", label: t("pickerWrapper.slots.afternoon") },
			{ id: "evening", label: t("pickerWrapper.slots.evening") },
		],
		[t],
	);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "title",
				type: "input",
				label: "title",
				defaultValue: t("pickerWrapper.sample.title"),
			},
			{
				name: "applyLabel",
				type: "input",
				label: "applyLabel",
				defaultValue: "",
			},
			{
				name: "revertLabel",
				type: "input",
				label: "revertLabel",
				defaultValue: "",
			},
			{
				name: "onApply",
				type: "switch",
				label: t("pickerWrapper.controls.onApply"),
				defaultValue: true,
			},
			{
				name: "onRevert",
				type: "switch",
				label: t("pickerWrapper.controls.onRevert"),
				defaultValue: true,
			},
			{
				name: "applyDisabled",
				type: "switch",
				label: "applyDisabled",
				defaultValue: false,
			},
			{
				name: "disabled",
				type: "switch",
				label: t("pickerWrapper.controls.disabled"),
				defaultValue: false,
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader
				title="PickerWrapper"
				lead={<InlineText text={t("pickerWrapper.lead")} />}
				component="picker-wrapper"
			/>

			<ComponentShowcase
				title="PickerWrapper"
				description={t("pickerWrapper.description")}
				controls={controls}
				renderPreview={(props) => (
					<PickerWrapperPreview settings={props} picker={picker} options={options} />
				)}
				renderValue={() => ({
					open: picker.open,
					draft: picker.draft,
					value: picker.value,
				})}
			/>

			<ShowcasePanel title={t("pickerWrapper.own.title")} lead={t("pickerWrapper.own.lead")}>
				<OwnDatePickerExample />
			</ShowcasePanel>

			<StandNotes
				title={t("pickerWrapper.notes.title")}
				notes={[
					t("pickerWrapper.notes.surface"),
					t("pickerWrapper.notes.opening"),
					t("pickerWrapper.notes.actions"),
					t("pickerWrapper.notes.closing"),
					t("pickerWrapper.notes.labels"),
				]}
			/>
		</div>
	);
}
