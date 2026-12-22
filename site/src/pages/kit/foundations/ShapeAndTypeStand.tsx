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

type Radius = "control" | "container" | "compact" | "pill";

// The class of each role, and the variable a product sets it with.
const RADII: readonly { id: Radius; className: string; variable: string }[] = [
	{ id: "control", className: "rounded-control", variable: "--md-radius-control" },
	{ id: "container", className: "rounded-container", variable: "--md-radius-container" },
	{ id: "compact", className: "rounded-compact", variable: "--md-radius-compact" },
	{ id: "pill", className: "rounded-pill", variable: "--md-radius-pill" },
];

// The class of each level, and the variable that holds its shadow in the theme of the page. The
// shadow is read from the variable: the computed `box-shadow` of a utility of Tailwind holds four
// more empty layers, of its rings and inner shadows.
const SHADOWS: readonly { className: string; variable: string }[] = [
	{ className: "shadow-elevation-1", variable: "--md-shadow-elevation-1" },
	{ className: "shadow-elevation-2", variable: "--md-shadow-elevation-2" },
	{ className: "shadow-elevation-3", variable: "--md-shadow-elevation-3" },
	{ className: "shadow-elevation-4", variable: "--md-shadow-elevation-4" },
	{ className: "shadow-elevation-5", variable: "--md-shadow-elevation-5" },
];

type Size = "textXs" | "textSm" | "textBase" | "textLg" | "textXl" | "text2xl";

// The sizes the components of the kit take, from the smallest.
const SIZES: readonly { id: Size; className: string }[] = [
	{ id: "textXs", className: "text-xs" },
	{ id: "textSm", className: "text-sm" },
	{ id: "textBase", className: "text-base" },
	{ id: "textLg", className: "text-lg" },
	{ id: "textXl", className: "text-xl" },
	{ id: "text2xl", className: "text-2xl" },
];

const WEIGHTS: readonly string[] = [
	"font-normal",
	"font-medium",
	"font-semibold",
	"font-bold",
	"font-extrabold",
];

type Curve =
	| "standard"
	| "standardDecelerate"
	| "standardAccelerate"
	| "emphasized"
	| "emphasizedDecelerate"
	| "emphasizedAccelerate";

const CURVES: readonly { id: Curve; className: string }[] = [
	{ id: "standard", className: "ease-standard" },
	{ id: "standardDecelerate", className: "ease-standard-decelerate" },
	{ id: "standardAccelerate", className: "ease-standard-accelerate" },
	{ id: "emphasized", className: "ease-emphasized" },
	{ id: "emphasizedDecelerate", className: "ease-emphasized-decelerate" },
	{ id: "emphasizedAccelerate", className: "ease-emphasized-accelerate" },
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
	variable,
}: {
	className: string;
	variable: string;
}): React.ReactElement {
	const [ref, value] = useComputedStyle<HTMLDivElement>(variable);

	return (
		<div className="min-w-0 space-y-3">
			<div
				ref={ref}
				className={cn("h-16 rounded-container bg-surface-container-lowest", className)}
			/>
			<TokenLine name={className} value={value} />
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
		<div className="flex flex-col gap-2 rounded-container border border-outline-variant p-4">
			<div className="flex items-baseline justify-between gap-4">
				<span ref={sizeRef} className={cn("text-on-surface", className)}>
					<span ref={heightRef}>{SAMPLE}</span>
				</span>
				<span className="shrink-0 font-mono text-xs text-on-surface-variant">{className}</span>
			</div>
			{size && (
				<p className="font-mono text-xs text-on-surface-variant">
					{size} / {height}
				</p>
			)}
			<p className="text-xs text-on-surface-variant">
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

function CurveSample({
	className,
	purpose,
	played,
}: {
	className: string;
	purpose: string;
	played: boolean;
}): React.ReactElement {
	const [ref, value] = useComputedStyle<HTMLDivElement>("transition-timing-function");

	return (
		<div className="min-w-0 space-y-2">
			<div className="h-4 overflow-hidden rounded-pill bg-surface-container-high">
				{/* The whole track moves, less the dot, so the dot ends at its right edge. */}
				<div
					ref={ref}
					className={cn(
						"h-4 w-full transition-transform duration-1000 motion-reduce:transition-none",
						className,
						played ? "translate-x-[calc(100%_-_1rem)]" : "translate-x-0",
					)}
				>
					<div className="size-4 rounded-pill bg-primary" />
				</div>
			</div>
			<TokenLine name={className} value={value} />
			<p className="text-sm text-on-surface-variant">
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
		compact: t("shapeAndType.radii.compact"),
		pill: t("shapeAndType.radii.pill"),
	};
	const sizes: Record<Size, string> = {
		textXs: t("shapeAndType.scale.textXs"),
		textSm: t("shapeAndType.scale.textSm"),
		textBase: t("shapeAndType.scale.textBase"),
		textLg: t("shapeAndType.scale.textLg"),
		textXl: t("shapeAndType.scale.textXl"),
		text2xl: t("shapeAndType.scale.text2xl"),
	};
	const curves: Record<Curve, string> = {
		standard: t("shapeAndType.motion.standard"),
		standardDecelerate: t("shapeAndType.motion.standardDecelerate"),
		standardAccelerate: t("shapeAndType.motion.standardAccelerate"),
		emphasized: t("shapeAndType.motion.emphasized"),
		emphasizedDecelerate: t("shapeAndType.motion.emphasizedDecelerate"),
		emphasizedAccelerate: t("shapeAndType.motion.emphasizedAccelerate"),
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
				className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4"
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
				className="grid grid-cols-1 gap-6 bg-surface-container-low sm:grid-cols-2 xl:grid-cols-5"
			>
				{SHADOWS.map((shadow) => (
					<ShadowSample
						key={shadow.className}
						className={shadow.className}
						variable={shadow.variable}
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
				className="space-y-4"
			>
				{SIZES.map((size) => (
					<SizeSample key={size.id} className={size.className} purpose={sizes[size.id]} />
				))}
			</ShowcasePanel>

			<ShowcasePanel
				title={t("shapeAndType.weights.title")}
				lead={t("shapeAndType.weights.lead")}
				className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5"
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
				<div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
					{CURVES.map((curve) => (
						<CurveSample
							key={curve.id}
							className={curve.className}
							purpose={curves[curve.id]}
							played={played}
						/>
					))}
				</div>
			</ShowcasePanel>
		</div>
	);
}
