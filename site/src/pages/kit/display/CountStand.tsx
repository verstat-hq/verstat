import { useTranslation } from "@verstat/i18n";
import { CheckboxGroup, Count, RadioGroup, SegmentedControl, Select } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { CountExample } from "./count/CountExample";

// The label of the setting is the name of the prop: it isn't translated, and the set doesn't
// depend on the language.
const controls: ShowcaseControl[] = [
	{ name: "value", type: "number", label: "value", defaultValue: 58831 },
];

export default function CountStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const [checked, setChecked] = useState<(string | number)[]>(["paid"]);
	const [radio, setRadio] = useState<string | number | null>("new");
	const [answer, setAnswer] = useState<string | number | null>("yes");
	const [selected, setSelected] = useState<string[] | null>(["paid"]);

	// Options with the number of records of each, as a filter of a collection gives them.
	const statuses = useMemo(
		() => [
			{ key: "new", label: t("count.statuses.new"), count: 3 },
			{ key: "paid", label: t("count.statuses.paid"), count: 1284 },
			{ key: "done", label: t("count.statuses.done"), count: 17 },
			{ key: "canceled", label: t("count.statuses.canceled"), count: 0 },
		],
		[t],
	);

	const answers = useMemo(
		() => [
			{ key: "yes", label: t("count.answers.yes"), count: 184 },
			{ key: "no", label: t("count.answers.no"), count: 196 },
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="Count" lead={t("count.lead")} component="count" />

			<ComponentShowcase
				title="Count"
				description={t("count.description")}
				controls={controls}
				renderPreview={(props) => (
					<span className="text-sm text-on-surface">
						{t("count.statuses.paid")}
						<Count value={Number(props.value) || 0} />
					</span>
				)}
			/>

			<ShowcasePanel
				title={t("count.inChoice.title")}
				lead={t("count.inChoice.lead")}
				className="grid gap-8 md:grid-cols-2"
			>
				<CountExample title="CheckboxGroup">
					<div className="max-w-xs">
						<CheckboxGroup
							aria-label="CheckboxGroup"
							items={statuses}
							itemValue="key"
							itemLabel="label"
							itemCount="count"
							value={checked}
							onChange={setChecked}
						/>
					</div>
				</CountExample>

				<CountExample title="RadioGroup">
					<div className="max-w-xs">
						<RadioGroup
							aria-label="RadioGroup"
							items={statuses}
							itemValue="key"
							itemLabel="label"
							itemCount="count"
							value={radio}
							onChange={setRadio}
						/>
					</div>
				</CountExample>

				<CountExample title="SegmentedControl">
					<div className="max-w-xs">
						<SegmentedControl
							aria-label="SegmentedControl"
							items={answers}
							itemValue="key"
							itemLabel="label"
							itemCount="count"
							value={answer}
							clearable
							fullWidthItems
							onChange={setAnswer}
						/>
					</div>
				</CountExample>

				<CountExample title="Select">
					<div className="max-w-xs">
						<Select
							aria-label="Select"
							placeholder={t("count.statusPlaceholder")}
							items={statuses}
							itemValue="key"
							itemLabel="label"
							itemCount="count"
							multiple
							value={selected}
							clearable
							onChange={(keys: string[] | null) => setSelected(keys)}
						/>
					</div>
				</CountExample>
			</ShowcasePanel>
		</div>
	);
}
