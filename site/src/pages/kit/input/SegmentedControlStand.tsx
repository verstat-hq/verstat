import { useTranslation } from "@verstat/i18n";
import { SegmentedControl, type SegmentedControlValue } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

/**
 * The kind of a repair, a segment of the showcase.
 *
 * `type`, not `interface`: the selectors of the kit require an index signature of an item
 * (`T extends Record<string, unknown>`), and an interface doesn't give one.
 */
type KindOption = { value: string; label: string; count: number };

/** The current selected value. */
function ValueDisplay({
	value,
}: {
	value: SegmentedControlValue | SegmentedControlValue[] | null | undefined;
}): React.ReactElement {
	const isEmpty =
		value === undefined || value === null || (Array.isArray(value) && value.length === 0);

	return (
		<div className="px-3 py-2 rounded-control bg-surface-container text-xs font-mono text-on-surface-variant">
			<span className="text-on-surface-variant/60 mr-1.5">value:</span>
			<span className={isEmpty ? "text-on-surface-variant/40 italic" : "text-primary font-bold"}>
				{value === null ? "null" : isEmpty ? "undefined" : JSON.stringify(value)}
			</span>
		</div>
	);
}

/** The preview of the showcase: the value lives here, and a copy goes up, for the block of the value. */
function SegmentedControlPreview({
	props,
	items,
	onValueChange,
}: {
	props: Record<string, unknown>;
	items: KindOption[];
	onValueChange: (val: SegmentedControlValue | SegmentedControlValue[] | null) => void;
}): React.ReactElement {
	const [value, setValue] = useState<SegmentedControlValue | SegmentedControlValue[] | null>(
		"warranty",
	);

	const handleChange = (v: SegmentedControlValue | SegmentedControlValue[] | null): void => {
		setValue(v);
		onValueChange(v);
	};

	return (
		<div className="w-full max-w-xs">
			<SegmentedControl
				items={items}
				itemValue="value"
				itemLabel="label"
				itemCount={props.showCount ? "count" : undefined}
				value={value}
				onChange={handleChange}
				size={props.size as "sm" | "md" | "lg"}
				layout={props.layout as "nowrap" | "wrap"}
				fullWidthItems={props.fullWidthItems as boolean}
				required={props.required as boolean}
				disabled={props.disabled as boolean}
				clearable={props.clearable as boolean}
				label={String(props.label)}
				helperText={props.helperText ? String(props.helperText) : undefined}
				errorMessage={props.errorMessage ? String(props.errorMessage) : undefined}
			/>
		</div>
	);
}

export default function SegmentedControlStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [showcaseVal, setShowcaseVal] = useState<
		SegmentedControlValue | SegmentedControlValue[] | null
	>("warranty");
	const [single, setSingle] = useState<SegmentedControlValue | null>("warranty");
	const [size, setSize] = useState<SegmentedControlValue | null>("M");
	const [workingDays, setWorkingDays] = useState<SegmentedControlValue[]>([
		"mon",
		"tue",
		"wed",
		"thu",
		"fri",
	]);
	const [scrollRepair, setScrollRepair] = useState<SegmentedControlValue | null>("3");
	const [wrapRepairs, setWrapRepairs] = useState<SegmentedControlValue[]>(["1", "3", "7"]);
	const [errorVal, setErrorVal] = useState<SegmentedControlValue | null>(null);

	const kindOptions = useMemo<KindOption[]>(
		() => [
			{ value: "warranty", label: t("segmentedControl.kinds.warranty"), count: 184 },
			{ value: "paid", label: t("segmentedControl.kinds.paid"), count: 196 },
		],
		[t],
	);

	const sizeOptions = useMemo(
		() => [
			{ id: "S", name: t("segmentedControl.sizes.small") },
			{ id: "M", name: t("segmentedControl.sizes.medium") },
			{ id: "L", name: t("segmentedControl.sizes.large") },
			{ id: "XL", name: t("segmentedControl.sizes.extraLarge") },
		],
		[t],
	);

	const workingDayOptions = useMemo(
		() => [
			{ code: "mon", title: t("segmentedControl.days.mon") },
			{ code: "tue", title: t("segmentedControl.days.tue") },
			{ code: "wed", title: t("segmentedControl.days.wed") },
			{ code: "thu", title: t("segmentedControl.days.thu") },
			{ code: "fri", title: t("segmentedControl.days.fri") },
			{ code: "sat", title: t("segmentedControl.days.sat") },
			{ code: "sun", title: t("segmentedControl.days.sun") },
		],
		[t],
	);

	// A long list: it shows the scrolling in one row and the wrapping onto several.
	const longRepairList = useMemo(
		() => [
			{ id: "1", name: t("segmentedControl.repairs.screen") },
			{ id: "2", name: t("segmentedControl.repairs.battery") },
			{ id: "3", name: t("segmentedControl.repairs.chargingPort") },
			{ id: "4", name: t("segmentedControl.repairs.waterDamage") },
			{ id: "5", name: t("segmentedControl.repairs.keyboard") },
			{ id: "6", name: t("segmentedControl.repairs.camera") },
			{ id: "7", name: t("segmentedControl.repairs.speaker") },
			{ id: "8", name: t("segmentedControl.repairs.dataRecovery") },
			{ id: "9", name: t("segmentedControl.repairs.softwareUpdate") },
		],
		[t],
	);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("segmentedControl.sample.label"),
			},
			{
				name: "helperText",
				type: "input",
				label: "helperText",
				defaultValue: t("segmentedControl.sample.helperText"),
			},
			{
				name: "errorMessage",
				type: "input",
				label: "errorMessage",
				defaultValue: "",
			},
			{
				name: "size",
				type: "select",
				label: "size",
				options: ["sm", "md", "lg"],
				defaultValue: "md",
			},
			{
				name: "layout",
				type: "select",
				label: "layout",
				options: ["nowrap", "wrap"],
				defaultValue: "nowrap",
			},
			{
				name: "fullWidthItems",
				type: "switch",
				label: "fullWidthItems",
				defaultValue: true,
			},
			{
				name: "showCount",
				type: "switch",
				label: t("segmentedControl.controls.showCount"),
				defaultValue: false,
			},
			{
				name: "required",
				type: "switch",
				label: "required",
				defaultValue: false,
			},
			{
				name: "disabled",
				type: "switch",
				label: "disabled",
				defaultValue: false,
			},
			{
				name: "clearable",
				type: "switch",
				label: t("segmentedControl.controls.clearable"),
				defaultValue: false,
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader
				title="SegmentedControl"
				lead={t("segmentedControl.lead")}
				component="segmented-control"
			/>

			<ComponentShowcase
				title="SegmentedControl"
				description={t("segmentedControl.description")}
				controls={controls}
				renderPreview={(props) => (
					<SegmentedControlPreview
						props={props}
						items={kindOptions}
						onValueChange={setShowcaseVal}
					/>
				)}
				renderValue={() => ({
					value: showcaseVal,
				})}
			/>

			<ShowcasePanel
				title={t("segmentedControl.examples.title")}
				lead={t("segmentedControl.examples.lead")}
				className="grid grid-cols-1 sm:grid-cols-2 gap-6"
			>
				<div className="space-y-2">
					<SegmentedControl
						items={kindOptions}
						value={single}
						onChange={(v) => setSingle(v as SegmentedControlValue | null)}
						label={t("segmentedControl.examples.single")}
						clearable
						fullWidthItems
					/>
					<ValueDisplay value={single} />
				</div>

				<div className="space-y-2">
					<SegmentedControl
						items={sizeOptions}
						itemValue="id"
						itemLabel="name"
						value={size}
						onChange={(v) => setSize(v as SegmentedControlValue | null)}
						label={t("segmentedControl.examples.size")}
						fullWidthItems
					/>
					<ValueDisplay value={size} />
				</div>

				<div className="space-y-2">
					<SegmentedControl
						items={workingDayOptions}
						itemValue="code"
						itemLabel="title"
						value={workingDays}
						onChange={(v) => setWorkingDays(v as SegmentedControlValue[])}
						label={t("segmentedControl.examples.multiple")}
						multiple
						fullWidthItems
					/>
					<ValueDisplay value={workingDays} />
				</div>

				<div className="space-y-2">
					<SegmentedControl
						items={longRepairList}
						itemValue="id"
						itemLabel="name"
						value={scrollRepair}
						onChange={(v) => setScrollRepair(v as SegmentedControlValue | null)}
						label={t("segmentedControl.examples.nowrap")}
						layout="nowrap"
					/>
					<ValueDisplay value={scrollRepair} />
				</div>

				<div className="space-y-2">
					<SegmentedControl
						items={longRepairList}
						itemValue="id"
						itemLabel="name"
						value={wrapRepairs}
						onChange={(v) => setWrapRepairs(v as SegmentedControlValue[])}
						label={t("segmentedControl.examples.wrap")}
						layout="wrap"
						multiple
					/>
					<ValueDisplay value={wrapRepairs} />
				</div>

				<div className="space-y-2">
					<SegmentedControl
						items={kindOptions}
						value={errorVal}
						onChange={(v) => setErrorVal(v as SegmentedControlValue | null)}
						label={t("segmentedControl.examples.withError")}
						errorMessage={t("segmentedControl.examples.required")}
						required
						fullWidthItems
					/>
					<ValueDisplay value={errorVal} />
				</div>
			</ShowcasePanel>
		</div>
	);
}
