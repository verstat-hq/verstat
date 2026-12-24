import { useTranslation } from "@verstat/i18n";
import { BottomSheet, Button } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { LONG_LINK } from "./long-link";

/** A row of the sample list in the sheet. */
interface DemoItem {
	id: string;
	name: string;
}

/** How many rows the sheet of the showcase shows: a short list, with no scrolling. */
const PREVIEW_ITEM_COUNT = 5;

/** The preview of the showcase: a component of its own, so that `useState` is called at the top level. */
function BottomSheetPreview({
	props,
	items,
}: {
	props: Record<string, unknown>;
	items: DemoItem[];
}): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const [isOpen, setIsOpen] = useState(false);

	const showCloseBtn =
		props.showCloseButton === "true"
			? true
			: props.showCloseButton === "false"
				? false
				: ("auto" as const);

	return (
		<div className="flex flex-col gap-3 items-center">
			<Button variant="filled" onClick={() => setIsOpen(true)}>
				{t("bottomSheet.preview.open")}
			</Button>

			<BottomSheet
				open={isOpen}
				onClose={() => setIsOpen(false)}
				title={String(props.title)}
				persistent={props.persistent as boolean}
				showCloseButton={showCloseBtn}
			>
				<div className="py-2 space-y-2">
					{items.slice(0, PREVIEW_ITEM_COUNT).map((item) => (
						<div
							key={item.id}
							className="px-3 py-3 rounded-control hover:bg-surface-container-high transition-colors cursor-pointer text-on-surface"
						>
							{item.name}
						</div>
					))}
				</div>
			</BottomSheet>
		</div>
	);
}

export default function BottomSheetStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const [basicOpen, setBasicOpen] = useState(false);
	const [actionsOpen, setActionsOpen] = useState(false);
	const [customActionsOpen, setCustomActionsOpen] = useState(false);
	const [longListOpen, setLongListOpen] = useState(false);
	const [longListWithButtonsOpen, setLongListWithButtonsOpen] = useState(false);
	const [longWordOpen, setLongWordOpen] = useState(false);
	const [persistentOpen, setPersistentOpen] = useState(false);

	// The sample data of the sheet with a list. Built here, not as a constant of the module: the
	// names of the devices depend on the language.
	const items = useMemo<DemoItem[]>(
		() => [
			{ id: "1", name: t("bottomSheet.devices.laptop") },
			{ id: "2", name: t("bottomSheet.devices.phone") },
			{ id: "3", name: t("bottomSheet.devices.tablet") },
			{ id: "4", name: t("bottomSheet.devices.monitor") },
			{ id: "5", name: t("bottomSheet.devices.printer") },
			{ id: "6", name: t("bottomSheet.devices.router") },
			{ id: "7", name: t("bottomSheet.devices.smartwatch") },
			{ id: "8", name: t("bottomSheet.devices.headphones") },
			{ id: "9", name: t("bottomSheet.devices.camera") },
			{ id: "10", name: t("bottomSheet.devices.gameConsole") },
			{ id: "11", name: t("bottomSheet.devices.speaker") },
			{ id: "12", name: t("bottomSheet.devices.keyboard") },
			{ id: "13", name: t("bottomSheet.devices.eReader") },
			{ id: "14", name: t("bottomSheet.devices.projector") },
			{ id: "15", name: t("bottomSheet.devices.drone") },
		],
		[t],
	);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "title",
				type: "input",
				label: "title",
				defaultValue: t("bottomSheet.sample.title"),
			},
			{
				name: "persistent",
				type: "switch",
				label: "persistent",
				defaultValue: false,
			},
			{
				name: "showCloseButton",
				type: "select",
				label: "showCloseButton",
				options: ["auto", "true", "false"],
				defaultValue: "auto",
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="BottomSheet" lead={t("bottomSheet.lead")} component="bottom-sheet" />

			{/* The live showcase */}
			<ComponentShowcase
				title="BottomSheet"
				description={t("bottomSheet.description")}
				controls={controls}
				renderPreview={(props) => <BottomSheetPreview props={props} items={items} />}
			/>

			{/* The gallery of examples */}
			<ShowcasePanel
				title={t("bottomSheet.examples.title")}
				lead={t("bottomSheet.examples.lead")}
				className="flex flex-wrap gap-3"
			>
				<Button variant="outlined" onClick={() => setBasicOpen(true)}>
					{t("bottomSheet.examples.basic.button")}
				</Button>

				{/* The buttons through the shortcut props */}
				<Button variant="outlined" onClick={() => setActionsOpen(true)}>
					{t("bottomSheet.examples.withButtons.button")}
				</Button>

				{/* A footer of its own, whole */}
				<Button variant="outlined" onClick={() => setCustomActionsOpen(true)}>
					{t("bottomSheet.examples.custom.button")}
				</Button>

				<Button variant="outlined" onClick={() => setLongListOpen(true)}>
					{t("bottomSheet.examples.longList.button")}
				</Button>

				<Button variant="outlined" onClick={() => setLongListWithButtonsOpen(true)}>
					{t("bottomSheet.examples.longListWithButtons.button")}
				</Button>

				<Button variant="outlined" onClick={() => setLongWordOpen(true)}>
					{t("bottomSheet.examples.longWord.button")}
				</Button>

				<Button variant="outlined" onClick={() => setPersistentOpen(true)}>
					{t("bottomSheet.examples.persistent.title")}
				</Button>
			</ShowcasePanel>

			{/* --- The sheets of the examples --- */}

			{/* Basic */}
			<BottomSheet
				open={basicOpen}
				onClose={() => setBasicOpen(false)}
				title={t("bottomSheet.examples.basic.title")}
			>
				<div className="py-4">
					<p className="text-on-surface-variant">{t("bottomSheet.examples.basic.body")}</p>
				</div>
			</BottomSheet>

			{/* With buttons */}
			<BottomSheet
				open={actionsOpen}
				onClose={() => setActionsOpen(false)}
				title={t("bottomSheet.examples.withButtons.title")}
				primaryAction={{
					label: t("bottomSheet.actions.save"),
					onClick: () => setActionsOpen(false),
				}}
				secondaryAction={{
					label: t("bottomSheet.actions.cancel"),
					onClick: () => setActionsOpen(false),
				}}
			>
				<p className="text-on-surface-variant">{t("bottomSheet.examples.withButtons.body")}</p>
			</BottomSheet>

			{/* A footer of its own */}
			<BottomSheet
				open={customActionsOpen}
				onClose={() => setCustomActionsOpen(false)}
				title={t("bottomSheet.examples.custom.title")}
				actions={
					<div className="flex gap-2 justify-end">
						<Button variant="outlined" size="sm" onClick={() => setCustomActionsOpen(false)}>
							{t("bottomSheet.examples.custom.draft")}
						</Button>
						<Button variant="tonal" size="sm" onClick={() => setCustomActionsOpen(false)}>
							{t("bottomSheet.examples.custom.schedule")}
						</Button>
						<Button variant="filled" size="sm" onClick={() => setCustomActionsOpen(false)}>
							{t("bottomSheet.actions.save")}
						</Button>
					</div>
				}
			>
				<p className="text-on-surface-variant">{t("bottomSheet.examples.custom.body")}</p>
			</BottomSheet>

			{/* A long list */}
			<BottomSheet
				open={longListOpen}
				onClose={() => setLongListOpen(false)}
				title={t("bottomSheet.sample.title")}
			>
				<ul className="py-2 space-y-1">
					{items.map((item) => (
						<li key={item.id}>
							<button
								type="button"
								className="w-full text-left px-3 py-3 rounded-control hover:bg-surface-container-high transition-colors cursor-pointer text-on-surface"
								onClick={() => setLongListOpen(false)}
							>
								{item.name}
							</button>
						</li>
					))}
				</ul>
			</BottomSheet>

			{/* A long list with buttons: the space above their line comes at the end of the scroll */}
			<BottomSheet
				open={longListWithButtonsOpen}
				onClose={() => setLongListWithButtonsOpen(false)}
				title={t("bottomSheet.sample.title")}
				primaryAction={{
					label: t("bottomSheet.actions.save"),
					onClick: () => setLongListWithButtonsOpen(false),
				}}
				secondaryAction={{
					label: t("bottomSheet.actions.cancel"),
					onClick: () => setLongListWithButtonsOpen(false),
				}}
			>
				<ul className="space-y-2">
					{items.map((item) => (
						<li
							key={item.id}
							className="rounded-control border border-outline-variant px-3 py-3 text-on-surface"
						>
							{item.name}
						</li>
					))}
				</ul>
			</BottomSheet>

			{/* A long word in the title: it breaks, and the ✕ keeps its size */}
			<BottomSheet
				open={longWordOpen}
				onClose={() => setLongWordOpen(false)}
				title={t("bottomSheet.examples.longWord.title", { link: LONG_LINK })}
				showCloseButton
				primaryAction={{
					label: t("bottomSheet.actions.save"),
					onClick: () => setLongWordOpen(false),
				}}
			>
				<p className="text-on-surface-variant">{t("bottomSheet.examples.longWord.body")}</p>
			</BottomSheet>

			{/* The persistent mode */}
			<BottomSheet
				open={persistentOpen}
				onClose={() => setPersistentOpen(false)}
				persistent={true}
				showCloseButton={true}
				title={t("bottomSheet.examples.persistent.title")}
				primaryAction={{
					label: t("bottomSheet.examples.persistent.close"),
					onClick: () => setPersistentOpen(false),
				}}
			>
				<p className="text-on-surface-variant">{t("bottomSheet.examples.persistent.body")}</p>
			</BottomSheet>
		</div>
	);
}
