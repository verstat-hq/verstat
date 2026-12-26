import { useTranslation } from "@verstat/i18n";
import {
	Button,
	Card,
	Checkbox,
	Chip,
	configurePress,
	IconButton,
	type PressEffect,
	type PressStrength,
	pressable,
	SegmentedControl,
	Switch,
} from "@verstat/ui";
import { ArrowRight, Heart, MoreHorizontal, Share2 } from "@verstat/ui/icons";
import { useEffect, useState } from "react";
import { InlineText } from "../../../article/InlineText";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ExampleValue } from "../../../showcase/ExampleValue";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { StandNotes } from "../../../showcase/StandNotes";
import laptop from "./press/laptop.svg";
import { TableRows } from "./press/TableRows";
import { DocumentLink } from "./shared/DocumentLink";

// The sample is code, one for both languages: the setting of a product, and an element of its own.
const USAGE_SAMPLE = `import { configurePress, pressable } from "@verstat/ui";

// Once, at the start of the application. Without it: a wave of medium strength.
configurePress({ effect: "squeeze", strength: "medium" });

// An element of your own that is pressed. No \`active:\` class.
<button type="button" className="rounded-control px-4 py-3" {...pressable("item")}>
  {t("records.open")}
</button>`;

// The labels of the settings are the names of the options: they aren't translated.
const controls: ShowcaseControl[] = [
	{
		name: "effect",
		type: "select",
		label: "effect",
		options: ["wave", "fill", "squeeze"],
		defaultValue: "wave",
	},
	{
		name: "strength",
		type: "select",
		label: "strength",
		options: ["soft", "medium", "strong"],
		defaultValue: "medium",
	},
];

/** The setting of the page: the whole site answers by it while the page is open, then by its own again. */
function PressSetting({
	effect,
	strength,
}: {
	effect: PressEffect;
	strength: PressStrength;
}): null {
	useEffect(() => {
		configurePress({ effect, strength });
		return () => configurePress({});
	}, [effect, strength]);
	return null;
}

/** The elements of the kit side by side: each answers by its kind. */
function Elements(): React.ReactElement {
	const { t } = useTranslation("kitFoundations");
	const [period, setPeriod] = useState<string | number | null>("day");
	const [isOn, setIsOn] = useState(true);
	const [isChecked, setIsChecked] = useState(false);

	return (
		<div className="w-full max-w-xl space-y-5">
			<div className="flex flex-wrap items-center gap-3">
				<Button>{t("press.elements.save")}</Button>
				<Button variant="tonal">{t("press.elements.save")}</Button>
				<Button variant="outlined">{t("press.elements.save")}</Button>
				<Button variant="text">{t("press.elements.save")}</Button>
				<IconButton label={t("press.elements.more")} icon={MoreHorizontal} />
			</div>
			<SegmentedControl
				aria-label={t("press.elements.period")}
				items={[
					{ value: "day", label: t("press.elements.day") },
					{ value: "week", label: t("press.elements.week") },
					{ value: "month", label: t("press.elements.month") },
				]}
				value={period}
				onChange={(value) => setPeriod(value as string)}
			/>
			<div className="flex flex-wrap gap-2">
				<Chip
					label={t("press.elements.status")}
					value={t("press.elements.statusNew")}
					onRemove={() => {}}
					removeLabel={t("press.elements.remove")}
				/>
			</div>
			<div className="max-w-xs space-y-1">
				<Switch label={t("press.elements.notify")} checked={isOn} onChange={(v) => setIsOn(!!v)} />
				<Checkbox
					label={t("press.elements.agree")}
					checked={isChecked}
					onChange={(event) => setIsChecked(event.target.checked)}
				/>
			</div>
		</div>
	);
}

/** A clickable card with a picture, a text and buttons of its own, and what was pressed last. */
function CardWithButtons(): React.ReactElement {
	const { t } = useTranslation("kitFoundations");
	const [last, setLast] = useState("—");

	return (
		<div className="flex flex-col gap-4 sm:flex-row sm:items-start">
			<Card
				interactive
				variant="outlined"
				className="w-full max-w-sm"
				onClick={() => setLast(t("press.card.itself"))}
			>
				<Card.Media src={laptop} alt={t("press.card.picture")} height={140} />
				<Card.Header
					title={t("press.card.title")}
					subtitle={t("press.card.subtitle")}
					action={
						<IconButton
							label={t("press.elements.more")}
							icon={MoreHorizontal}
							size="sm"
							onClick={() => setLast(t("press.elements.more"))}
						/>
					}
				/>
				<Card.Content className="pt-2">{t("press.card.text")}</Card.Content>
				<Card.Footer align="between">
					<div className="flex gap-1">
						<IconButton
							label={t("press.card.like")}
							icon={Heart}
							onClick={() => setLast(t("press.card.like"))}
						/>
						<IconButton
							label={t("press.card.share")}
							icon={Share2}
							onClick={() => setLast(t("press.card.share"))}
						/>
					</div>
					<Button variant="tonal" onClick={() => setLast(t("press.card.order"))}>
						{t("press.card.order")}
					</Button>
				</Card.Footer>
			</Card>
			<div className="min-w-0 flex-1">
				<ExampleValue name={t("press.card.last")} value={last} />
			</div>
		</div>
	);
}

/** Rows of a product's own, in a box that scrolls: a scroll under a finger lights nothing. */
function ScrolledRows(): React.ReactElement {
	const { t } = useTranslation("kitFoundations");
	const [last, setLast] = useState(0);

	return (
		<div className="max-w-md space-y-3">
			<div className="h-56 divide-y divide-outline-variant overflow-y-auto rounded-container border border-outline-variant">
				{Array.from({ length: 24 }, (_, index) => index + 1).map((number) => (
					<button
						key={number}
						type="button"
						className="flex w-full items-center justify-between px-4 py-3 text-left text-sm text-on-surface"
						onClick={() => setLast(number)}
						{...pressable("item")}
					>
						{t("press.rows.row", { number })}
						<ArrowRight aria-hidden className="size-4 text-on-surface-variant" />
					</button>
				))}
			</div>
			<ExampleValue
				name={t("press.card.last")}
				value={last === 0 ? "—" : t("press.rows.row", { number: last })}
			/>
		</div>
	);
}

/** One element of each kind, made without a component of the kit. */
function Kinds(): React.ReactElement {
	const { t } = useTranslation("kitFoundations");

	return (
		<div className="grid gap-4 sm:grid-cols-2">
			{(["button", "cell", "item", "card"] as const).map((kind) => (
				<div key={kind} className="space-y-2">
					<button
						type="button"
						className="w-full rounded-container bg-secondary-container px-4 py-5 font-mono text-sm text-on-secondary-container"
						{...pressable(kind)}
					>
						{`pressable("${kind}")`}
					</button>
					<p className="text-sm text-on-surface-variant">
						<InlineText text={t(`press.kinds.${kind}`)} />
					</p>
				</div>
			))}
		</div>
	);
}

export default function PressStand(): React.ReactElement {
	const { t } = useTranslation("kitFoundations");

	return (
		<div className="space-y-8">
			<div>
				<StandHeader title={t("press.title")} lead={<InlineText text={t("press.lead")} />} />
				<DocumentLink document="press.md" checklist="press" />
			</div>

			<ComponentShowcase
				title={t("press.setting.title")}
				description={t("press.setting.description")}
				controls={controls}
				renderPreview={(props) => (
					<>
						<PressSetting
							effect={props.effect as PressEffect}
							strength={props.strength as PressStrength}
						/>
						<Elements />
					</>
				)}
			/>

			<ShowcasePanel title={t("press.card.panel")} lead={t("press.card.lead")}>
				<CardWithButtons />
			</ShowcasePanel>

			<ShowcasePanel title={t("press.rows.title")} lead={t("press.rows.lead")}>
				<ScrolledRows />
			</ShowcasePanel>

			<ShowcasePanel title={t("press.table.title")} lead={t("press.table.lead")}>
				<TableRows />
			</ShowcasePanel>

			<ShowcasePanel title={t("press.kinds.title")} lead={t("press.kinds.lead")}>
				<Kinds />
			</ShowcasePanel>

			<StandNotes
				title={t("press.usage.title")}
				lead={t("press.usage.lead")}
				notes={[
					t("press.usage.once"),
					t("press.usage.own"),
					t("press.usage.keyboard"),
					t("press.usage.motion"),
					t("press.usage.fields"),
				]}
				code={USAGE_SAMPLE}
			/>
		</div>
	);
}
