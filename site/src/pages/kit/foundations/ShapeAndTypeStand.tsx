import { useTranslation } from "@verstat/i18n";
import { Button, cn } from "@verstat/ui";
import { Play } from "@verstat/ui/icons";
import { useState } from "react";
import { InlineText } from "../../../article/InlineText";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { DocumentLink } from "./shared/DocumentLink";
import { useComputedStyle } from "./shared/use-computed-style";

/*
 * Every value on this page is read from the element that shows it, as the browser computes it from
 * the CSS: the kit has no table of its tokens in code, its CSS is the one source. The classes are
 * written whole: Tailwind makes only those it finds in the sources as they are, not glued from parts.
 */

/** The sample of a line of text: the name of the framework, one in both languages, not in a dictionary. */
const SAMPLE = "Verstat";

type Radius = "control" | "container" | "menu" | "compact" | "pill";

// The class of each role, and the variable a product sets it with.
const RADII: readonly { id: Radius; className: string; variable: string }[] = [
	{ id: "control", className: "rounded-control", variable: "--md-radius-control" },
	{ id: "container", className: "rounded-container", variable: "--md-radius-container" },
	{ id: "menu", className: "rounded-menu", variable: "--md-radius-menu" },
	{ id: "compact", className: "rounded-compact", variable: "--md-radius-compact" },
	{ id: "pill", className: "rounded-pill", variable: "--md-radius-pill" },
];

type Shadow = "panel" | "menu" | "window" | "control" | "controlFilled";

// The color under each shadow is that of what has it, as in the kit.
const SHADOWS: readonly { id: Shadow; className: string; surface: string; variable: string }[] = [
	{
		id: "panel",
		className: "shadow-panel",
		surface: "bg-surface",
		variable: "--md-shadow-panel",
	},
	{ id: "menu", className: "shadow-menu", surface: "bg-raised", variable: "--md-shadow-menu" },
	{
		id: "window",
		className: "shadow-window",
		surface: "bg-surface",
		variable: "--md-shadow-window",
	},
	{
		id: "control",
		className: "shadow-control",
		surface: "bg-surface",
		variable: "--md-shadow-control",
	},
	{
		id: "controlFilled",
		className: "shadow-control-filled",
		surface: "bg-primary",
		variable: "--md-shadow-control-filled",
	},
];

type Control = "sm" | "md" | "lg";

const CONTROLS: readonly { id: Control; className: string; variable: string }[] = [
	{ id: "sm", className: "h-control-sm", variable: "--md-control-sm" },
	{ id: "md", className: "h-control", variable: "--md-control" },
	{ id: "lg", className: "h-control-lg", variable: "--md-control-lg" },
];

type Size = "pageTitle" | "windowTitle" | "cardTitle" | "body" | "caption" | "counter";

const SIZES: readonly { id: Size; className: string }[] = [
	{ id: "pageTitle", className: "font-title text-page-title" },
	{ id: "windowTitle", className: "font-title text-window-title" },
	{ id: "cardTitle", className: "font-title text-card-title" },
	{ id: "body", className: "text-body" },
	{ id: "caption", className: "text-caption" },
	{ id: "counter", className: "text-counter" },
];

const WEIGHTS: readonly string[] = ["font-medium", "font-semibold", "font-bold"];

type Duration = "quick" | "near" | "far";

const DURATIONS: readonly { id: Duration; className: string }[] = [
	{ id: "quick", className: "duration-quick" },
	{ id: "near", className: "duration-near" },
	{ id: "far", className: "duration-far" },
];

type Curve = "enter" | "exit";

const CURVES: readonly { id: Curve; className: string }[] = [
	{ id: "enter", className: "ease-enter" },
	{ id: "exit", className: "ease-exit" },
];

/** A name from code and, under it, the value the browser gives it now. */
function TokenLine({ name, value }: { name: string; value: string }): React.ReactElement {
	return (
		<p className="min-w-0 break-words font-mono text-xs">
			<span className="block font-semibold text-on-surface">{name}</span>
			{value && <span className="block text-on-surface-variant">{value}</span>}
		</p>
	);
}

function RadiusSample({
	className,
	variable,
	purpose,
}: {
	className: string;
	variable: string;
	purpose: string;
}): React.ReactElement {
	const [ref, value] = useComputedStyle<HTMLDivElement>("border-top-left-radius");

	return (
		<div className="min-w-0 space-y-2">
			<div
				ref={ref}
				className={cn("size-20 border border-primary/40 bg-primary-container", className)}
			/>
			<TokenLine name={className} value={value} />
			<p className="font-mono text-xs text-on-surface-variant">{variable}</p>
			<p className="text-sm text-on-surface-variant">
				<InlineText text={purpose} />
			</p>
		</div>
	);
}

function ShadowSample({
	className,
	surface,
	variable,
	purpose,
}: {
	className: string;
	surface: string;
	variable: string;
	purpose: string;
}): React.ReactElement {
	return (
		<div className="min-w-0 space-y-3">
			<div className={cn("h-16 rounded-container", surface, className)} />
			<TokenLine name={className} value={variable} />
			<p className="text-body text-on-surface-variant">
				<InlineText text={purpose} />
			</p>
		</div>
	);
}

function ControlSample({
	className,
	variable,
	purpose,
}: {
	className: string;
	variable: string;
	purpose: string;
}): React.ReactElement {
	const [ref, value] = useComputedStyle<HTMLDivElement>("height");

	return (
		<div className="min-w-0 space-y-2">
			<div
				ref={ref}
				className={cn(
					"w-full max-w-40 rounded-control border border-primary/40 bg-primary-container",
					className,
				)}
			/>
			<TokenLine name={className} value={value} />
			<p className="font-mono text-xs text-on-surface-variant">{variable}</p>
			<p className="text-body text-on-surface-variant">
				<InlineText text={purpose} />
			</p>
		</div>
	);
}

function SizeSample({
	className,
	purpose,
}: {
	className: string;
	purpose: string;
}): React.ReactElement {
	const [sizeRef, size] = useComputedStyle<HTMLSpanElement>("font-size");
	// The inner line inherits the size and the height of the outer one, and gives the height.
	const [heightRef, height] = useComputedStyle<HTMLSpanElement>("line-height");

	return (
		<div className="flex flex-col gap-1 border-outline-variant border-b py-3 last:border-0">
			<div className="flex items-baseline justify-between gap-4">
				<span ref={sizeRef} className={cn("text-on-surface", className)}>
					<span ref={heightRef}>{SAMPLE}</span>
				</span>
				<span className="text-right font-mono text-xs text-on-surface-variant">
					{className}
					{size && ` · ${size} / ${height}`}
				</span>
			</div>
			<p className="text-caption text-on-surface-variant">
				<InlineText text={purpose} />
			</p>
		</div>
	);
}

function WeightSample({ className }: { className: string }): React.ReactElement {
	const [ref, value] = useComputedStyle<HTMLSpanElement>("font-weight");

	return (
		<div className="min-w-0 space-y-1">
			<span ref={ref} className={cn("block text-2xl text-on-surface", className)}>
				{SAMPLE}
			</span>
			<TokenLine name={className} value={value} />
		</div>
	);
}

/** A dot that crosses its track: by a duration of the kit, or slowly, by one of its curves. */
function MotionSample({
	name,
	className,
	property,
	purpose,
	played,
}: {
	name: string;
	className: string;
	property: string;
	purpose: string;
	played: boolean;
}): React.ReactElement {
	const [ref, value] = useComputedStyle<HTMLDivElement>(property);

	return (
		<div className="min-w-0 space-y-2">
			<div className="h-4 overflow-hidden rounded-pill bg-surface-container-high">
				{/* The whole track moves, less the dot, so the dot ends at its right edge. */}
				<div
					ref={ref}
					className={cn(
						"h-4 w-full transition-transform motion-reduce:transition-none",
						className,
						played ? "translate-x-[calc(100%_-_1rem)]" : "translate-x-0",
					)}
				>
					<div className="size-4 rounded-pill bg-primary" />
				</div>
			</div>
			<TokenLine name={name} value={value} />
			<p className="text-body text-on-surface-variant">
				<InlineText text={purpose} />
			</p>
		</div>
	);
}

export default function ShapeAndTypeStand(): React.ReactElement {
	const { t } = useTranslation("kitFoundations");
	const [fontRef, font] = useComputedStyle<HTMLParagraphElement>("font-family");
	const [played, setPlayed] = useState(false);

	// A call for each key, as the type wants the text of every one: a key glued from an identifier
	// would hide from a search of the dictionary.
	const radii: Record<Radius, string> = {
		control: t("shapeAndType.radii.control"),
		container: t("shapeAndType.radii.container"),
		menu: t("shapeAndType.radii.menu"),
		compact: t("shapeAndType.radii.compact"),
		pill: t("shapeAndType.radii.pill"),
	};
	const shadows: Record<Shadow, string> = {
		panel: t("shapeAndType.shadows.panel"),
		menu: t("shapeAndType.shadows.menu"),
		window: t("shapeAndType.shadows.window"),
		control: t("shapeAndType.shadows.control"),
		controlFilled: t("shapeAndType.shadows.controlFilled"),
	};
	const controls: Record<Control, string> = {
		sm: t("shapeAndType.controls.sm"),
		md: t("shapeAndType.controls.md"),
		lg: t("shapeAndType.controls.lg"),
	};
	const sizes: Record<Size, string> = {
		pageTitle: t("shapeAndType.scale.pageTitle"),
		windowTitle: t("shapeAndType.scale.windowTitle"),
		cardTitle: t("shapeAndType.scale.cardTitle"),
		body: t("shapeAndType.scale.body"),
		caption: t("shapeAndType.scale.caption"),
		counter: t("shapeAndType.scale.counter"),
	};
	const durations: Record<Duration, string> = {
		quick: t("shapeAndType.motion.quick"),
		near: t("shapeAndType.motion.near"),
		far: t("shapeAndType.motion.far"),
	};
	const curves: Record<Curve, string> = {
		enter: t("shapeAndType.motion.enter"),
		exit: t("shapeAndType.motion.exit"),
	};

	return (
		<div className="space-y-8">
			<div>
				<StandHeader
					title={t("shapeAndType.title")}
					lead={<InlineText text={t("shapeAndType.lead")} />}
				/>
				<DocumentLink document="ui.md#the-tokens" />
			</div>

			<ShowcasePanel
				title={t("shapeAndType.radii.title")}
				lead={t("shapeAndType.radii.lead")}
				className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-5"
			>
				{RADII.map((radius) => (
					<RadiusSample
						key={radius.id}
						className={radius.className}
						variable={radius.variable}
						purpose={radii[radius.id]}
					/>
				))}
			</ShowcasePanel>

			<ShowcasePanel
				title={t("shapeAndType.shadows.title")}
				lead={t("shapeAndType.shadows.lead")}
				className="grid grid-cols-1 gap-8 bg-ground sm:grid-cols-2 xl:grid-cols-5"
			>
				{SHADOWS.map((shadow) => (
					<ShadowSample
						key={shadow.id}
						className={shadow.className}
						surface={shadow.surface}
						variable={shadow.variable}
						purpose={shadows[shadow.id]}
					/>
				))}
			</ShowcasePanel>

			<ShowcasePanel
				title={t("shapeAndType.controls.title")}
				lead={t("shapeAndType.controls.lead")}
				className="grid grid-cols-1 gap-6 sm:grid-cols-3"
			>
				{CONTROLS.map((control) => (
					<ControlSample
						key={control.id}
						className={control.className}
						variable={control.variable}
						purpose={controls[control.id]}
					/>
				))}
			</ShowcasePanel>

			<ShowcasePanel
				title={t("shapeAndType.font.title")}
				lead={t("shapeAndType.font.lead")}
				className="space-y-6"
			>
				<div className="space-y-2">
					<p ref={fontRef} className="font-sans text-4xl text-on-surface">
						{SAMPLE}
					</p>
					<TokenLine name="--font-sans" value={font} />
					<p className="text-sm text-on-surface-variant">
						<InlineText text={t("shapeAndType.font.variable")} />
					</p>
				</div>
			</ShowcasePanel>

			<ShowcasePanel
				title={t("shapeAndType.scale.title")}
				lead={t("shapeAndType.scale.lead")}
				className="py-3"
			>
				{SIZES.map((size) => (
					<SizeSample key={size.id} className={size.className} purpose={sizes[size.id]} />
				))}
			</ShowcasePanel>

			<ShowcasePanel
				title={t("shapeAndType.weights.title")}
				lead={t("shapeAndType.weights.lead")}
				className="grid grid-cols-2 gap-6 sm:grid-cols-3"
			>
				{WEIGHTS.map((weight) => (
					<WeightSample key={weight} className={weight} />
				))}
			</ShowcasePanel>

			<ShowcasePanel
				title={t("shapeAndType.motion.title")}
				lead={t("shapeAndType.motion.lead")}
				className="space-y-6"
			>
				<Button
					variant="tonal"
					size="sm"
					icon={<Play className="size-4" aria-hidden="true" />}
					onClick={() => setPlayed((value) => !value)}
				>
					{t("shapeAndType.motion.play")}
				</Button>
				<div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
					{DURATIONS.map((duration) => (
						<MotionSample
							key={duration.id}
							name={duration.className}
							className={cn("ease-enter", duration.className)}
							property="transition-duration"
							purpose={durations[duration.id]}
							played={played}
						/>
					))}
				</div>
				<div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
					{CURVES.map((curve) => (
						<MotionSample
							key={curve.id}
							name={curve.className}
							className={cn("duration-1000", curve.className)}
							property="transition-timing-function"
							purpose={curves[curve.id]}
							played={played}
						/>
					))}
				</div>
			</ShowcasePanel>
		</div>
	);
}
