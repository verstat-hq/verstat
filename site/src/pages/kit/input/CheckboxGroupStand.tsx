import { useTranslation } from "@verstat/i18n";
import { CheckboxGroup, type CheckboxGroupValue } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { LongListExample } from "./checkbox/LongListExample";

/**
 * A service in the list of the showcase.
 *
 * `type`, not `interface`: the selectors of the kit require an index signature of an item
 * (`T extends Record<string, unknown>`), and an interface doesn't give one.
 */
type ServiceItem = { id: string; title: string; info: string; count: number };

/** The current selected value. */
function ValueDisplay({ value }: { value: CheckboxGroupValue[] | undefined }): React.ReactElement {
	const isEmpty = value === undefined || value === null || value.length === 0;

	return (
		<div className="px-3 py-2 rounded-control bg-surface-container text-xs font-mono text-on-surface-variant">
			<span className="text-on-surface-variant mr-1.5">value:</span>
			<span className={isEmpty ? "text-on-surface-variant italic" : "text-primary font-bold"}>
				{isEmpty ? "[]" : JSON.stringify(value)}
			</span>
		</div>
	);
}

/** The preview of the showcase: the value lives here, and a copy goes up, for the block of the value. */
function CheckboxGroupPreview({
	props,
	items,
	onValueChange,
}: {
	props: Record<string, unknown>;
	items: ServiceItem[];
	onValueChange: (val: CheckboxGroupValue[]) => void;
}): React.ReactElement {
	const [value, setValue] = useState<CheckboxGroupValue[]>(["s1", "s2"]);

	const handleChange = (v: CheckboxGroupValue[]): void => {
		setValue(v);
		onValueChange(v);
	};

	return (
		<div className="w-full max-w-sm">
			<CheckboxGroup
				items={items}
				itemValue="id"
				itemLabel="title"
				itemDescription={props.showDescription ? "info" : undefined}
				itemCount={props.showCount ? "count" : undefined}
				value={value}
				onChange={handleChange}
				size={props.size as "sm" | "md" | "lg"}
				orientation={props.orientation as "vertical" | "horizontal"}
				variant={props.variant as "default" | "card"}
				required={props.required as boolean}
				disabled={props.disabled as boolean}
				label={String(props.label)}
				helperText={props.helperText ? String(props.helperText) : undefined}
				errorMessage={props.errorMessage ? String(props.errorMessage) : undefined}
			/>
		</div>
	);
}

export default function CheckboxGroupStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [showcaseVal, setShowcaseVal] = useState<CheckboxGroupValue[]>(["s1", "s2"]);
	const [singleVal, setSingleVal] = useState<CheckboxGroupValue[]>(["s1"]);
	const [cardVal, setCardVal] = useState<CheckboxGroupValue[]>(["protector"]);
	const [horizVal, setHorizVal] = useState<CheckboxGroupValue[]>(["s1", "s4"]);
	const [errorVal, setErrorVal] = useState<CheckboxGroupValue[]>([]);

	const services = useMemo<ServiceItem[]>(
		() => [
			{
				id: "s1",
				title: t("checkboxGroup.services.diagnostics.title"),
				info: t("checkboxGroup.services.diagnostics.info"),
				count: 1284,
			},
			{
				id: "s2",
				title: t("checkboxGroup.services.screenReplacement.title"),
				info: t("checkboxGroup.services.screenReplacement.info"),
				count: 317,
			},
			{
				id: "s3",
				title: t("checkboxGroup.services.cleaning.title"),
				info: t("checkboxGroup.services.cleaning.info"),
				count: 42,
			},
			{
				id: "s4",
				title: t("checkboxGroup.services.batteryReplacement.title"),
				info: t("checkboxGroup.services.batteryReplacement.info"),
				count: 0,
			},
		],
		[t],
	);

	const extraOptions = useMemo(
		() => [
			{ code: "protector", title: t("checkboxGroup.extras.protector") },
			{ code: "gift-box", title: t("checkboxGroup.extras.giftBox") },
			{ code: "express", title: t("checkboxGroup.extras.express") },
		],
		[t],
	);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("checkboxGroup.sample.label"),
			},
			{
				name: "helperText",
				type: "input",
				label: "helperText",
				defaultValue: t("checkboxGroup.sample.helperText"),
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
				name: "orientation",
				type: "select",
				label: "orientation",
				options: ["vertical", "horizontal"],
				defaultValue: "vertical",
			},
			{
				name: "variant",
				type: "select",
				label: "variant",
				options: ["default", "card"],
				defaultValue: "default",
			},
			{
				name: "showDescription",
				type: "switch",
				label: t("checkboxGroup.controls.showDescription"),
				defaultValue: false,
			},
			{
				name: "showCount",
				type: "switch",
				label: t("checkboxGroup.controls.showCount"),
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
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="CheckboxGroup" lead={t("checkboxGroup.lead")} component="checkbox" />

			<ComponentShowcase
				title="CheckboxGroup"
				description={t("checkboxGroup.description")}
				controls={controls}
				renderPreview={(props) => (
					<CheckboxGroupPreview props={props} items={services} onValueChange={setShowcaseVal} />
				)}
				renderValue={() => ({
					value: showcaseVal,
					selectedServices: services.filter((s) => showcaseVal.includes(s.id)).map((s) => s.title),
				})}
			/>

			<ShowcasePanel
				title={t("checkboxGroup.examples.title")}
				lead={t("checkboxGroup.examples.lead")}
				className="grid grid-cols-1 sm:grid-cols-2 gap-6"
			>
				<div className="space-y-2">
					<CheckboxGroup
						items={services}
						itemValue="id"
						itemLabel="title"
						value={singleVal}
						onChange={setSingleVal}
						label={t("checkboxGroup.examples.single")}
					/>
					<ValueDisplay value={singleVal} />
				</div>

				<div className="space-y-2">
					<CheckboxGroup
						items={extraOptions}
						itemValue="code"
						itemLabel="title"
						value={cardVal}
						onChange={setCardVal}
						variant="card"
						label={t("checkboxGroup.examples.card")}
					/>
					<ValueDisplay value={cardVal} />
				</div>

				<div className="space-y-2">
					<CheckboxGroup
						items={services}
						itemValue="id"
						itemLabel="title"
						value={horizVal}
						onChange={setHorizVal}
						orientation="horizontal"
						label={t("checkboxGroup.examples.horizontal")}
					/>
					<ValueDisplay value={horizVal} />
				</div>

				<div className="space-y-2">
					<CheckboxGroup
						items={services}
						itemValue="id"
						itemLabel="title"
						value={errorVal}
						onChange={setErrorVal}
						label={t("checkboxGroup.examples.withError")}
						errorMessage={t("checkboxGroup.examples.required")}
						required
					/>
					<ValueDisplay value={errorVal} />
				</div>
			</ShowcasePanel>

			<ShowcasePanel title={t("checkboxGroup.long.title")} lead={t("checkboxGroup.long.lead")}>
				<div className="max-w-sm">
					<LongListExample />
				</div>
			</ShowcasePanel>
		</div>
	);
}
