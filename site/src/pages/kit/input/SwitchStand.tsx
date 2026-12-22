import { useTranslation } from "@verstat/i18n";
import { Switch, TouchSwitch } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

/** The value of the prop `checked` under an example, as code. */
function ValueDisplay({ value }: { value: boolean | null | undefined }): React.ReactElement {
	const { t } = useTranslation("kitInput");

	return (
		<div className="px-3 py-2 rounded-control bg-surface-container text-xs font-mono text-on-surface-variant">
			<span className="text-on-surface-variant/60 mr-1.5">checked:</span>
			<span
				className={
					value === null || value === undefined
						? "text-on-surface-variant/40 italic"
						: "text-primary font-bold"
				}
			>
				{value === null ? t("switch.nullValue") : String(value)}
			</span>
		</div>
	);
}

function SwitchPreview({
	props,
	onValueChange,
}: {
	props: Record<string, unknown>;
	onValueChange: (val: boolean | null) => void;
}): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [checked, setChecked] = useState<boolean | null>(null);

	const handleChange = (v: boolean | null): void => {
		setChecked(v);
		onValueChange(v);
	};

	return (
		<div className="w-full max-w-sm">
			<Switch
				label={String(props.label)}
				description={props.showDescription ? t("switch.sample.description") : undefined}
				checked={checked}
				onChange={handleChange}
				allowNull={props.allowNull as boolean}
				switchPosition={props.switchPosition as "right" | "left"}
				variant={props.variant as "default" | "card"}
				size={props.size as "sm" | "md" | "lg"}
				required={props.required as boolean}
				disabled={props.disabled as boolean}
				helperText={props.helperText ? String(props.helperText) : undefined}
				errorMessage={props.errorMessage ? String(props.errorMessage) : undefined}
			/>
		</div>
	);
}

export default function SwitchStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [showcaseVal, setShowcaseVal] = useState<boolean | null>(null);
	const [binaryVal, setBinaryVal] = useState<boolean | null>(true);
	const [initialNullVal, setInitialNullVal] = useState<boolean | null>(null);
	const [clearableNullVal, setClearableNullVal] = useState<boolean | null>(null);
	const [cardVal, setCardVal] = useState<boolean | null>(true);
	const [errorVal, setErrorVal] = useState<boolean | null>(null);
	const [aliasVal, setAliasVal] = useState<boolean | null>(null);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "label",
				type: "input",
				label: "label",
				defaultValue: t("switch.sample.label"),
			},
			{
				name: "helperText",
				type: "input",
				label: "helperText",
				defaultValue: "",
			},
			{
				name: "errorMessage",
				type: "input",
				label: "errorMessage",
				defaultValue: "",
			},
			{
				name: "showDescription",
				type: "switch",
				label: t("switch.controls.showDescription"),
				defaultValue: false,
			},
			{
				name: "size",
				type: "select",
				label: "size",
				options: ["sm", "md", "lg"],
				defaultValue: "md",
			},
			{
				name: "switchPosition",
				type: "select",
				label: "switchPosition",
				options: ["right", "left"],
				defaultValue: "right",
			},
			{
				name: "variant",
				type: "select",
				label: "variant",
				options: ["default", "card"],
				defaultValue: "default",
			},
			{
				name: "allowNull",
				type: "switch",
				label: t("switch.controls.allowNull"),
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
			<StandHeader title="Switch" lead={t("switch.lead")} component="switch" />

			<ComponentShowcase
				title="Switch"
				description={t("switch.description")}
				controls={controls}
				renderPreview={(props) => <SwitchPreview props={props} onValueChange={setShowcaseVal} />}
				renderValue={() => ({
					checked: showcaseVal,
				})}
			/>

			<ShowcasePanel
				title={t("switch.examples.title")}
				lead={t("switch.examples.lead")}
				className="grid grid-cols-1 sm:grid-cols-2 gap-6"
			>
				{/* 1. An ordinary switch of two positions. */}
				<div className="space-y-2">
					<Switch
						label={t("switch.examples.binary.label")}
						checked={binaryVal}
						onChange={setBinaryVal}
					/>
					<ValueDisplay value={binaryVal} />
				</div>

				{/* 2. null at the start, with no way back to it (allowNull=false). */}
				<div className="space-y-2">
					<Switch
						label={t("switch.examples.initialNull.label")}
						description={t("switch.examples.initialNull.description")}
						checked={initialNullVal}
						onChange={setInitialNullVal}
						allowNull={false}
					/>
					<ValueDisplay value={initialNullVal} />
				</div>

				{/* 3. Three positions, with a reset (allowNull=true). */}
				<div className="space-y-2">
					<Switch
						label={t("switch.examples.clearable.label")}
						description={t("switch.examples.clearable.description")}
						checked={clearableNullVal}
						onChange={setClearableNullVal}
						allowNull
					/>
					<ValueDisplay value={clearableNullVal} />
				</div>

				{/* 4. The variant of a card. */}
				<div className="space-y-2">
					<Switch
						label={t("switch.examples.card.label")}
						description={t("switch.examples.card.description")}
						checked={cardVal}
						onChange={setCardVal}
						variant="card"
					/>
					<ValueDisplay value={cardVal} />
				</div>

				{/* 5. An error of validation. */}
				<div className="space-y-2">
					<Switch
						label={t("switch.examples.error.label")}
						checked={errorVal}
						onChange={setErrorVal}
						errorMessage={t("switch.examples.error.message")}
						required
					/>
					<ValueDisplay value={errorVal} />
				</div>
			</ShowcasePanel>

			{/* The second name of the same component. */}
			<ShowcasePanel title="TouchSwitch" lead={t("switch.alias.lead")} className="space-y-3">
				<div className="w-full max-w-sm space-y-2">
					<TouchSwitch
						label={t("switch.alias.label")}
						description={t("switch.alias.description")}
						checked={aliasVal}
						onChange={setAliasVal}
						allowNull
					/>
					<ValueDisplay value={aliasVal} />
				</div>
				<p className="flex flex-wrap items-center gap-2 font-mono text-xs text-on-surface-variant">
					<code>TouchSwitch === Switch</code>
					<span aria-hidden="true">→</span>
					<code className="font-bold text-primary">{String(TouchSwitch === Switch)}</code>
				</p>
			</ShowcasePanel>
		</div>
	);
}
