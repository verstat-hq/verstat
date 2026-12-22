import { useTranslation } from "@verstat/i18n";
import { RadioGroup, type RadioGroupValue } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

/**
 * A technician in the list of the showcase.
 *
 * `type`, not `interface`: the selectors of the kit require an index signature of an item
 * (`T extends Record<string, unknown>`), and an interface doesn't give one.
 */
type TechnicianItem = { id: string; name: string; description: string; count: number };

/** The current selected value. */
function ValueDisplay({
	value,
}: {
	value: RadioGroupValue | null | undefined;
}): React.ReactElement {
	return (
		<div className="px-3 py-2 rounded-control bg-surface-container text-xs font-mono text-on-surface-variant">
			<span className="text-on-surface-variant/60 mr-1.5">value:</span>
			<span
				className={
					value === null || value === undefined
						? "text-on-surface-variant/40 italic"
						: "text-primary font-bold"
				}
			>
				{value === null ? "null" : value === undefined ? "undefined" : JSON.stringify(value)}
			</span>
		</div>
	);
}

/** The preview of the showcase: the value lives here, and a copy goes up, for the block of the value. */
function RadioGroupPreview({
	props,
	items,
	onValueChange,
}: {
	props: Record<string, unknown>;
	items: TechnicianItem[];
	onValueChange: (val: RadioGroupValue | null) => void;
}): React.ReactElement {
	const [value, setValue] = useState<RadioGroupValue | null>("m1");

	const handleChange = (v: RadioGroupValue | null): void => {
		setValue(v);
		onValueChange(v);
	};

	return (
		<div className="w-full max-w-sm">
			<RadioGroup
				items={items}
				itemValue="id"
				itemLabel="name"
				itemDescription={props.showDescription ? "description" : undefined}
				itemCount={props.showCount ? "count" : undefined}
				value={value}
				onChange={handleChange}
				size={props.size as "sm" | "md" | "lg"}
				orientation={props.orientation as "vertical" | "horizontal"}
				variant={props.variant as "default" | "card"}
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

export default function RadioGroupStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [showcaseVal, setShowcaseVal] = useState<RadioGroupValue | null>("m1");
	const [singleVal, setSingleVal] = useState<RadioGroupValue | null>("m1");
	const [cardVal, setCardVal] = useState<RadioGroupValue | null>("card");
	const [horizVal, setHorizVal] = useState<RadioGroupValue | null>("m2");
	const [errorVal, setErrorVal] = useState<RadioGroupValue | null>(null);

	const technicians = useMemo<TechnicianItem[]>(
		() => [
			{
				id: "m1",
				name: t("radioGroup.technicians.petrenko.name"),
				description: t("radioGroup.technicians.petrenko.description"),
				count: 1284,
			},
			{
				id: "m2",
				name: t("radioGroup.technicians.sydorenko.name"),
				description: t("radioGroup.technicians.sydorenko.description"),
				count: 317,
			},
			{
				id: "m3",
				name: t("radioGroup.technicians.kravchenko.name"),
				description: t("radioGroup.technicians.kravchenko.description"),
				count: 0,
			},
		],
		[t],
	);

	const paymentMethods = useMemo(
		() => [
			{
				id: "card",
				title: t("radioGroup.payment.card.title"),
				info: t("radioGroup.payment.card.info"),
			},
			{
				id: "cash",
				title: t("radioGroup.payment.cash.title"),
				info: t("radioGroup.payment.cash.info"),
			},
			{
				id: "terminal",
				title: t("radioGroup.payment.terminal.title"),
				info: t("radioGroup.payment.terminal.info"),
			},
		],
		[t],
	);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("radioGroup.sample.label"),
			},
			{
				name: "helperText",
				type: "input",
				label: "helperText",
				defaultValue: t("radioGroup.sample.helperText"),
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
				label: t("radioGroup.controls.showDescription"),
				defaultValue: false,
			},
			{
				name: "showCount",
				type: "switch",
				label: t("radioGroup.controls.showCount"),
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
				label: t("radioGroup.controls.clearable"),
				defaultValue: true,
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="RadioGroup" lead={t("radioGroup.lead")} component="radio" />

			<ComponentShowcase
				title="RadioGroup"
				description={t("radioGroup.description")}
				controls={controls}
				renderPreview={(props) => (
					<RadioGroupPreview props={props} items={technicians} onValueChange={setShowcaseVal} />
				)}
				renderValue={() => ({
					value: showcaseVal,
					selectedMaster: technicians.find((m) => m.id === showcaseVal)?.name ?? null,
				})}
			/>

			<ShowcasePanel
				title={t("radioGroup.examples.title")}
				lead={t("radioGroup.examples.lead")}
				className="grid grid-cols-1 sm:grid-cols-2 gap-6"
			>
				<div className="space-y-2">
					<RadioGroup
						items={technicians}
						itemValue="id"
						itemLabel="name"
						value={singleVal}
						onChange={setSingleVal}
						label={t("radioGroup.examples.single")}
						clearable
					/>
					<ValueDisplay value={singleVal} />
				</div>

				<div className="space-y-2">
					<RadioGroup
						items={paymentMethods}
						itemValue="id"
						itemLabel="title"
						itemDescription="info"
						value={cardVal}
						onChange={setCardVal}
						variant="card"
						label={t("radioGroup.examples.card")}
					/>
					<ValueDisplay value={cardVal} />
				</div>

				<div className="space-y-2">
					<RadioGroup
						items={technicians}
						itemValue="id"
						itemLabel="name"
						value={horizVal}
						onChange={setHorizVal}
						orientation="horizontal"
						label={t("radioGroup.examples.horizontal")}
					/>
					<ValueDisplay value={horizVal} />
				</div>

				<div className="space-y-2">
					<RadioGroup
						items={technicians}
						itemValue="id"
						itemLabel="name"
						value={errorVal}
						onChange={setErrorVal}
						label={t("radioGroup.examples.withError")}
						errorMessage={t("radioGroup.examples.required")}
						required
					/>
					<ValueDisplay value={errorVal} />
				</div>
			</ShowcasePanel>
		</div>
	);
}
