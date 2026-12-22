import { useTranslation } from "@verstat/i18n";
import { Button, IconButton } from "@verstat/ui";
import { ChevronLeft, MoreHorizontal, Pencil, Plus, Trash2, X } from "@verstat/ui/icons";
import { useMemo } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

const ICONS = { X, Plus, Pencil, Trash2, MoreHorizontal, ChevronLeft } as const;

const SIZES = ["sm", "md", "lg"] as const;
const VARIANTS = ["standard", "filled", "tonal", "elevated", "outlined", "text"] as const;

export default function IconButtonStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "variant",
				type: "select",
				label: "variant",
				options: [...VARIANTS],
				defaultValue: "standard",
			},
			{
				name: "size",
				type: "select",
				label: "size",
				options: [...SIZES],
				defaultValue: "md",
			},
			{
				name: "icon",
				type: "select",
				label: "icon",
				options: Object.keys(ICONS),
				defaultValue: "X",
			},
			{
				name: "label",
				type: "input",
				label: t("iconButton.controls.label"),
				defaultValue: t("iconButton.sample"),
			},
			{ name: "loading", type: "switch", label: "loading", defaultValue: false },
			{ name: "disabled", type: "switch", label: "disabled", defaultValue: false },
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="IconButton" lead={t("iconButton.lead")} component="icon-button" />

			<ComponentShowcase
				title="IconButton"
				description={t("iconButton.description")}
				controls={controls}
				renderPreview={(props) => (
					<IconButton
						label={String(props.label)}
						icon={ICONS[props.icon as keyof typeof ICONS]}
						variant={props.variant as (typeof VARIANTS)[number]}
						size={props.size as (typeof SIZES)[number]}
						loading={Boolean(props.loading)}
						disabled={Boolean(props.disabled)}
					/>
				)}
			/>

			{/*
			 * The main test of acceptance: in a row the heights and the roundings must match. A
			 * mismatch is visible only side by side, hence this block rather than a description.
			 */}
			<ShowcasePanel
				title={t("iconButton.row.title")}
				lead={t("iconButton.row.lead")}
				className="space-y-4"
			>
				{SIZES.map((size) => (
					<div key={size} className="flex items-center gap-2">
						<span className="w-8 text-xs text-on-surface-variant">{size}</span>
						<Button variant="filled" size={size}>
							{t("iconButton.row.save")}
						</Button>
						<Button variant="text" size={size}>
							{t("iconButton.row.cancel")}
						</Button>
						<IconButton label={t("iconButton.row.add")} icon={Plus} variant="filled" size={size} />
						<IconButton
							label={t("iconButton.row.edit")}
							icon={Pencil}
							variant="outlined"
							size={size}
						/>
						<IconButton label={t("iconButton.row.more")} icon={MoreHorizontal} size={size} />
					</div>
				))}
			</ShowcasePanel>

			<ShowcasePanel
				title={t("iconButton.variants.title")}
				lead={t("iconButton.variants.lead")}
				className="flex flex-wrap items-center gap-3"
			>
				{VARIANTS.map((variant) => (
					<div key={variant} className="flex flex-col items-center gap-1.5">
						<IconButton label={variant} icon={Pencil} variant={variant} />
						<span className="text-xs text-on-surface-variant">{variant}</span>
					</div>
				))}
			</ShowcasePanel>

			<ShowcasePanel
				title={t("iconButton.hitArea.title")}
				lead={t("iconButton.hitArea.lead")}
				className="flex items-center gap-6 [&_button]:before:outline [&_button]:before:outline-dashed [&_button]:before:outline-primary/60"
			>
				{SIZES.map((size) => (
					<div key={size} className="flex flex-col items-center gap-2">
						<IconButton label={t("iconButton.hitArea.size", { size })} icon={X} size={size} />
						<span className="text-xs text-on-surface-variant">{size}</span>
					</div>
				))}
			</ShowcasePanel>

			<ShowcasePanel
				title={t("iconButton.states.title")}
				lead={t("iconButton.states.lead")}
				className="flex items-center gap-3"
			>
				<IconButton label={t("iconButton.states.regular")} icon={Trash2} />
				<IconButton label={t("iconButton.states.loading")} icon={Trash2} loading />
				<IconButton label={t("iconButton.states.disabled")} icon={Trash2} disabled />
				<IconButton label={t("iconButton.states.delete")} icon={Trash2} variant="filled" loading />
			</ShowcasePanel>
		</div>
	);
}
