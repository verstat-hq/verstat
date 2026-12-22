import { useTranslation } from "@verstat/i18n";
import { countInRange, RangeSlider, type RangeValue } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { StandHeader } from "../../../showcase/StandHeader";

/** The lower bounds of the quick buttons, in days: "over 30", "over 60" and so on. */
const PRESET_DAYS = [30, 60, 90, 180] as const;

/**
 * The days without a visit of 1,400 invented clients: many recent ones and a long tail of old
 * ones, the very case the slider has its compressed scale for.
 */
function daysSample(max: number): number[] {
	let seed = 7;
	const random = (): number => {
		seed = (seed * 1664525 + 1013904223) >>> 0;
		return seed / 4294967296;
	};
	return Array.from({ length: 1400 }, () => {
		const r = random();
		const share = r < 0.35 ? random() * 0.04 : r < 0.6 ? 0.04 + random() * 0.08 : random();
		return Math.round(share * max);
	});
}

function RangeSliderPreview({
	props,
	onValueChange,
}: {
	props: Record<string, unknown>;
	onValueChange: (value: RangeValue) => void;
}): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [range, setRange] = useState<RangeValue>([60, null]);
	const max = Number(props.max ?? 1500);
	const sample = useMemo(() => daysSample(max), [max]);
	const presets = useMemo(
		() =>
			PRESET_DAYS.map((days) => ({
				label: t("rangeSlider.preset", { days }),
				value: [days, null] as RangeValue,
			})),
		[t],
	);

	const change = (next: RangeValue): void => {
		setRange(next);
		onValueChange(next);
	};

	return (
		<div className="flex w-full max-w-sm flex-col gap-2 p-2">
			<RangeSlider
				value={range}
				onChange={change}
				min={0}
				max={max}
				scale={props.scale as "linear" | "compressed"}
				presets={props.presets ? presets : undefined}
				distribution={props.histogram ? sample : undefined}
				aria-label={t("rangeSlider.ariaLabel")}
				disabled={Boolean(props.disabled)}
			/>
			<p className="text-on-surface-variant text-sm">
				{t("rangeSlider.remaining", {
					remaining: countInRange(sample, range),
					total: sample.length,
				})}
			</p>
		</div>
	);
}

export default function RangeSliderStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [current, setCurrent] = useState<RangeValue>([60, null]);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "scale",
				type: "select",
				label: "scale",
				options: ["linear", "compressed"],
				defaultValue: "compressed",
			},
			{
				name: "presets",
				type: "switch",
				label: t("rangeSlider.controls.presets"),
				defaultValue: true,
			},
			{
				name: "histogram",
				type: "switch",
				label: t("rangeSlider.controls.histogram"),
				defaultValue: true,
			},
			{ name: "max", type: "number", label: "max", defaultValue: 1500 },
			{ name: "disabled", type: "switch", label: "disabled", defaultValue: false },
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="RangeSlider" lead={t("rangeSlider.lead")} component="range-slider" />

			<ComponentShowcase
				title="RangeSlider"
				description={t("rangeSlider.description")}
				controls={controls}
				renderPreview={(props) => <RangeSliderPreview props={props} onValueChange={setCurrent} />}
				renderValue={() => ({ value: current })}
			/>
		</div>
	);
}
