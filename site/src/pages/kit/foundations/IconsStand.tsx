import { useTranslation } from "@verstat/i18n";
import { cn } from "@verstat/ui";
import {
	BookA,
	BookOpen,
	Boxes,
	CalendarDays,
	Check,
	ChevronDown,
	ChevronRight,
	Coins,
	Compass,
	Download,
	Globe,
	Hash,
	Languages,
	LayoutGrid,
	ListChecks,
	type LucideIcon,
	Menu,
	Moon,
	Palette,
	PanelLeftClose,
	PanelLeftOpen,
	Play,
	ScrollText,
	Search,
	Shapes,
	Sparkles,
	SquareStack,
	Sun,
	Terminal,
	TextCursorInput,
	Workflow,
	X,
} from "@verstat/ui/icons";
import { useMemo } from "react";
import { CodeBlock } from "../../../article/CodeBlock";
import { InlineText } from "../../../article/InlineText";
import { ProseList } from "../../../article/ProseList";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { DocumentLink } from "./shared/DocumentLink";

interface IconSample {
	/** The name of the export, as an import writes the icon; not translated. */
	name: string;
	icon: LucideIcon;
}

/**
 * A small part of the set: the icons of the components of the shell, and of the navigation and the
 * switcher of versions of this site. They are imported by name on purpose: the whole set isn't
 * pulled into the page.
 */
const ICONS: IconSample[] = [
	{ name: "Menu", icon: Menu },
	{ name: "Search", icon: Search },
	{ name: "Check", icon: Check },
	{ name: "X", icon: X },
	{ name: "ChevronRight", icon: ChevronRight },
	{ name: "ChevronDown", icon: ChevronDown },
	{ name: "Sun", icon: Sun },
	{ name: "Moon", icon: Moon },
	{ name: "Globe", icon: Globe },
	{ name: "PanelLeftClose", icon: PanelLeftClose },
	{ name: "PanelLeftOpen", icon: PanelLeftOpen },
	{ name: "Compass", icon: Compass },
	{ name: "BookOpen", icon: BookOpen },
	{ name: "Play", icon: Play },
	{ name: "Boxes", icon: Boxes },
	{ name: "Sparkles", icon: Sparkles },
	{ name: "ListChecks", icon: ListChecks },
	{ name: "Workflow", icon: Workflow },
	{ name: "ScrollText", icon: ScrollText },
	{ name: "Terminal", icon: Terminal },
	{ name: "Download", icon: Download },
	{ name: "Coins", icon: Coins },
	{ name: "CalendarDays", icon: CalendarDays },
	{ name: "Hash", icon: Hash },
	{ name: "Languages", icon: Languages },
	{ name: "BookA", icon: BookA },
	{ name: "TextCursorInput", icon: TextCursorInput },
	{ name: "Shapes", icon: Shapes },
	{ name: "Palette", icon: Palette },
	{ name: "LayoutGrid", icon: LayoutGrid },
	{ name: "SquareStack", icon: SquareStack },
];

// The sample of code is a text of the site: one for both languages, its comments in English.
const IMPORT_SAMPLE = `import { type LucideIcon, Search, Wrench } from "@verstat/ui/icons";

// An icon is a component: token classes set its size and colour.
export function SearchHint() {
  return <Search className="size-5 text-on-surface-variant" aria-hidden="true" />;
}

// The navigation and most components take the component itself, not an element.
const moduleIcon: LucideIcon = Wrench;`;

export default function IconsStand(): React.ReactElement {
	const { t } = useTranslation("kitFoundations");

	// The options are whole classes: Tailwind makes only those written in the source as a string,
	// not glued from parts.
	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "size",
				type: "select",
				label: t("icons.controls.size"),
				options: ["size-4", "size-5", "size-6", "size-8"],
				defaultValue: "size-6",
			},
			{
				name: "color",
				type: "select",
				label: t("icons.controls.color"),
				options: [
					"text-on-surface",
					"text-on-surface-variant",
					"text-primary",
					"text-secondary",
					"text-tertiary",
					"text-success",
					"text-warning",
					"text-error",
				],
				defaultValue: "text-on-surface-variant",
			},
			{
				name: "strokeWidth",
				type: "select",
				label: "strokeWidth",
				options: ["1.5", "2", "2.5"],
				defaultValue: "2",
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<div>
				<StandHeader title={t("icons.title")} lead={<InlineText text={t("icons.lead")} />} />
				<DocumentLink document="icons.md" />
			</div>

			<ComponentShowcase
				title={t("icons.title")}
				description={t("icons.description")}
				controls={controls}
				renderPreview={(props) => (
					<div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
						{ICONS.map(({ name, icon: Icon }) => (
							<div
								key={name}
								className="flex min-w-0 flex-col items-center gap-2 rounded-control border border-outline-variant/40 bg-surface px-2 py-3"
							>
								<Icon
									className={cn(String(props.size), String(props.color))}
									strokeWidth={Number(props.strokeWidth)}
									aria-hidden="true"
								/>
								<span className="max-w-full truncate font-mono text-[11px] text-on-surface-variant">
									{name}
								</span>
							</div>
						))}
					</div>
				)}
				renderValue={(props) => ({
					className: `${String(props.size)} ${String(props.color)}`,
					strokeWidth: Number(props.strokeWidth),
				})}
			/>

			<ShowcasePanel title={t("icons.usage.title")} lead={t("icons.usage.lead")}>
				<CodeBlock code={IMPORT_SAMPLE} />
			</ShowcasePanel>

			<ShowcasePanel title={t("icons.notes.title")}>
				<ProseList
					items={[
						t("icons.notes.source"),
						t("icons.notes.component"),
						t("icons.notes.props"),
						t("icons.notes.names"),
					]}
				/>
			</ShowcasePanel>
		</div>
	);
}
