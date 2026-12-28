import { useTranslation } from "@verstat/i18n";
import { Button, Chip, Popover } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

/**
 * The panel of the showcase. A component of its own, so that the open state lives in a component and
 * not in the render function of the showcase.
 */
function Demo({ align, side }: { align: string; side: string }): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const [open, setOpen] = useState(false);

	return (
		<Popover
			open={open}
			onOpenChange={setOpen}
			label={t("popover.demo.label")}
			align={align as "start" | "center" | "end"}
			side={side as "bottom" | "top" | "right" | "left"}
			className="flex w-72 flex-col gap-3 p-4"
			trigger={<Button variant="outlined">{t("popover.demo.trigger")}</Button>}
		>
			<p className="text-sm text-on-surface">{t("popover.demo.body")}</p>
			<Button size="sm" onClick={() => setOpen(false)}>
				{t("popover.demo.done")}
			</Button>
		</Popover>
	);
}

/** A panel with more lines than fit: they scroll between the title and the button. */
function LongPanel(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const [open, setOpen] = useState(false);

	return (
		<Popover
			open={open}
			onOpenChange={setOpen}
			label={t("popover.long.title")}
			maxHeight={320}
			className="flex w-72 flex-col"
			trigger={<Button variant="outlined">{t("popover.long.trigger")}</Button>}
		>
			<p className="shrink-0 px-4 py-3 font-semibold text-on-surface">{t("popover.long.title")}</p>
			<ol className="min-h-0 flex-1 list-inside list-decimal space-y-2 overflow-y-auto border-outline-variant border-y px-4 py-3 text-sm">
				{Array.from({ length: 24 }, (_, index) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: the lines never change their places
					<li key={index}>{t("popover.long.line")}</li>
				))}
			</ol>
			<div className="flex shrink-0 justify-end p-3">
				<Button variant="text" onClick={() => setOpen(false)}>
					{t("popover.demo.done")}
				</Button>
			</div>
		</Popover>
	);
}

export default function PopoverStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const [chipOpen, setChipOpen] = useState(false);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "align",
				type: "select",
				label: t("popover.controls.align"),
				options: ["start", "center", "end"],
				defaultValue: "start",
			},
			{
				name: "side",
				type: "select",
				label: t("popover.controls.side"),
				options: ["bottom", "top", "right", "left"],
				defaultValue: "bottom",
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="Popover" lead={t("popover.lead")} component="popover" />

			<ComponentShowcase
				title="Popover"
				description={t("popover.description")}
				controls={controls}
				renderPreview={(props) => <Demo align={String(props.align)} side={String(props.side)} />}
			/>

			<ShowcasePanel title={t("popover.chip.title")} lead={t("popover.chip.lead")}>
				<Popover
					open={chipOpen}
					onOpenChange={setChipOpen}
					label={t("popover.chip.label")}
					className="w-64 p-4 text-sm text-on-surface"
					trigger={
						<Chip
							label={t("popover.chip.label")}
							value={t("popover.chip.value")}
							onRemove={() => setChipOpen(false)}
							removeLabel={t("popover.chip.remove")}
						/>
					}
				>
					{t("popover.chip.body")}
				</Popover>
			</ShowcasePanel>

			<ShowcasePanel title={t("popover.long.heading")} lead={t("popover.long.lead")}>
				<LongPanel />
			</ShowcasePanel>
		</div>
	);
}
