import { useTranslation } from "@verstat/i18n";
import { Button, Modal } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { LONG_LINK } from "./long-link";

/** The entries of the example with a long content: enough for its body to scroll. */
const LONG_CONTENT = Array.from({ length: 40 }, (_, index) => index + 1);

/** The preview of the showcase: a component of its own, so that `useState` is called at the top level. */
function ModalPreview({ props }: { props: Record<string, unknown> }): React.ReactElement {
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
				{t("modal.preview.open")}
			</Button>

			<Modal
				open={isOpen}
				onClose={() => setIsOpen(false)}
				title={String(props.title)}
				persistent={props.persistent as boolean}
				showCloseButton={showCloseBtn}
				primaryAction={
					props.hasPrimaryAction
						? {
								label: String(props.primaryLabel),
								onClick: () => setIsOpen(false),
								loading: props.primaryLoading as boolean,
								disabled: props.primaryDisabled as boolean,
							}
						: undefined
				}
				secondaryAction={
					props.hasSecondaryAction
						? {
								label: String(props.secondaryLabel),
								onClick: () => setIsOpen(false),
							}
						: undefined
				}
			>
				<div className="space-y-3">
					<p className="text-on-surface-variant">{t("modal.preview.body")}</p>
					{Boolean(props.persistent) && (
						<p className="text-sm text-warning font-medium">{t("modal.preview.persistentHint")}</p>
					)}
				</div>
			</Modal>
		</div>
	);
}

export default function ModalStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const [basicOpen, setBasicOpen] = useState(false);
	const [actionsOpen, setActionsOpen] = useState(false);
	const [customActionsOpen, setCustomActionsOpen] = useState(false);
	const [persistentOpen, setPersistentOpen] = useState(false);
	const [longContentOpen, setLongContentOpen] = useState(false);
	const [longWordOpen, setLongWordOpen] = useState(false);
	const [nestedOuterOpen, setNestedOuterOpen] = useState(false);
	const [nestedInnerOpen, setNestedInnerOpen] = useState(false);

	// The labels of the settings are the paths of the props: `primaryAction.label` is a field of the
	// object that goes into `primaryAction`.
	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "title",
				type: "input",
				label: "title",
				defaultValue: t("modal.sample.title"),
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
			{
				name: "hasPrimaryAction",
				type: "switch",
				label: "primaryAction",
				defaultValue: false,
			},
			{
				name: "primaryLabel",
				type: "input",
				label: "primaryAction.label",
				defaultValue: t("modal.actions.save"),
			},
			{
				name: "primaryLoading",
				type: "switch",
				label: "primaryAction.loading",
				defaultValue: false,
			},
			{
				name: "primaryDisabled",
				type: "switch",
				label: "primaryAction.disabled",
				defaultValue: false,
			},
			{
				name: "hasSecondaryAction",
				type: "switch",
				label: "secondaryAction",
				defaultValue: false,
			},
			{
				name: "secondaryLabel",
				type: "input",
				label: "secondaryAction.label",
				defaultValue: t("modal.actions.cancel"),
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="Modal" lead={t("modal.lead")} component="modal" />

			{/* The live showcase */}
			<ComponentShowcase
				title="Modal"
				description={t("modal.description")}
				controls={controls}
				renderPreview={(props) => <ModalPreview props={props} />}
			/>

			{/* The gallery of examples */}
			<ShowcasePanel
				title={t("modal.examples.title")}
				lead={t("modal.examples.lead")}
				className="flex flex-wrap gap-3"
			>
				<Button variant="outlined" onClick={() => setBasicOpen(true)}>
					{t("modal.examples.basic.button")}
				</Button>
				<Button variant="outlined" onClick={() => setActionsOpen(true)}>
					{t("modal.examples.withButtons.button")}
				</Button>
				<Button variant="outlined" onClick={() => setCustomActionsOpen(true)}>
					{t("modal.examples.custom.button")}
				</Button>
				<Button variant="outlined" onClick={() => setPersistentOpen(true)}>
					{t("modal.examples.persistent.button")}
				</Button>
				<Button variant="outlined" onClick={() => setLongContentOpen(true)}>
					{t("modal.examples.longContent.button")}
				</Button>
				<Button variant="outlined" onClick={() => setLongWordOpen(true)}>
					{t("modal.examples.longWord.button")}
				</Button>
				<Button variant="outlined" onClick={() => setNestedOuterOpen(true)}>
					{t("modal.examples.nested.button")}
				</Button>
			</ShowcasePanel>

			{/* --- The windows of the examples --- */}

			{/* Basic */}
			<Modal
				open={basicOpen}
				onClose={() => setBasicOpen(false)}
				title={t("modal.examples.basic.title")}
			>
				<div className="py-4">
					<p className="text-on-surface-variant">{t("modal.examples.basic.body")}</p>
				</div>
			</Modal>

			{/* With buttons */}
			<Modal
				open={actionsOpen}
				onClose={() => setActionsOpen(false)}
				title={t("modal.examples.withButtons.title")}
				primaryAction={{
					label: t("modal.actions.save"),
					onClick: () => setActionsOpen(false),
				}}
				secondaryAction={{
					label: t("modal.actions.cancel"),
					onClick: () => setActionsOpen(false),
				}}
			>
				<p className="text-on-surface-variant">{t("modal.examples.withButtons.body")}</p>
			</Modal>

			{/* A footer of its own */}
			<Modal
				open={customActionsOpen}
				onClose={() => setCustomActionsOpen(false)}
				title={t("modal.examples.custom.title")}
				actions={
					<div className="flex gap-2 justify-end">
						<Button variant="outlined" size="sm" onClick={() => setCustomActionsOpen(false)}>
							{t("modal.examples.custom.draft")}
						</Button>
						<Button variant="tonal" size="sm" onClick={() => setCustomActionsOpen(false)}>
							{t("modal.examples.custom.schedule")}
						</Button>
						<Button variant="filled" size="sm" onClick={() => setCustomActionsOpen(false)}>
							{t("modal.actions.save")}
						</Button>
					</div>
				}
			>
				<p className="text-on-surface-variant">{t("modal.examples.custom.body")}</p>
			</Modal>

			{/* The persistent mode: the window doesn't close, and shakes */}
			<Modal
				open={persistentOpen}
				onClose={() => setPersistentOpen(false)}
				persistent={true}
				title={t("modal.examples.persistent.title")}
				primaryAction={{
					label: t("modal.examples.persistent.close"),
					onClick: () => setPersistentOpen(false),
				}}
			>
				<div className="space-y-3">
					<p className="text-on-surface-variant">{t("modal.examples.persistent.body")}</p>
					<p className="text-sm text-on-surface-variant">{t("modal.examples.persistent.note")}</p>
				</div>
			</Modal>

			{/* A long content with buttons: the space above their line comes at the end of the scroll */}
			<Modal
				open={longContentOpen}
				onClose={() => setLongContentOpen(false)}
				title={t("modal.examples.longContent.title")}
				primaryAction={{
					label: t("modal.actions.close"),
					onClick: () => setLongContentOpen(false),
				}}
			>
				<ul className="space-y-2">
					{LONG_CONTENT.map((number) => (
						<li
							key={number}
							className="rounded-control border border-outline-variant px-3 py-2 text-sm text-on-surface"
						>
							{t("modal.examples.longContent.row", { number })}
						</li>
					))}
				</ul>
			</Modal>

			{/* A long word in the title: it breaks, and the ✕ keeps its size */}
			<Modal
				open={longWordOpen}
				onClose={() => setLongWordOpen(false)}
				title={t("modal.examples.longWord.title", { link: LONG_LINK })}
				showCloseButton
				primaryAction={{
					label: t("modal.actions.close"),
					onClick: () => setLongWordOpen(false),
				}}
			>
				<p className="text-on-surface-variant">{t("modal.examples.longWord.body")}</p>
			</Modal>

			{/* Nested windows: one over another */}
			<Modal
				open={nestedOuterOpen}
				onClose={() => setNestedOuterOpen(false)}
				title={t("modal.examples.nested.outerTitle")}
			>
				<div className="py-4 space-y-5">
					<p className="text-on-surface-variant">{t("modal.examples.nested.outerBody")}</p>

					{/* A form, imitated */}
					<div className="space-y-4">
						<div className="space-y-1.5">
							<span className="text-sm font-medium text-on-surface">
								{t("modal.examples.nested.form.clientName")}
							</span>
							<div className="h-10 rounded-control border border-outline-variant bg-surface-container px-3 flex items-center text-on-surface-variant text-sm">
								{t("modal.examples.nested.form.clientNameValue")}
							</div>
						</div>

						<div className="space-y-1.5">
							<span className="text-sm font-medium text-on-surface">
								{t("modal.examples.nested.form.phone")}
							</span>
							<div className="h-10 rounded-control border border-outline-variant bg-surface-container px-3 flex items-center text-on-surface-variant text-sm">
								+380 67 123 45 67
							</div>
						</div>

						<div className="space-y-1.5">
							<span className="text-sm font-medium text-on-surface">
								{t("modal.examples.nested.form.device")}
							</span>
							<div className="h-10 rounded-control border border-outline-variant bg-surface-container px-3 flex items-center text-on-surface-variant text-sm">
								{t("modal.examples.nested.form.deviceValue")}
							</div>
						</div>

						<div className="space-y-1.5">
							<span className="text-sm font-medium text-on-surface">
								{t("modal.examples.nested.form.service")}
							</span>
							<div className="h-10 rounded-control border border-outline-variant bg-surface-container px-3 flex items-center justify-between text-on-surface-variant text-sm">
								<span>{t("modal.examples.nested.form.serviceValue")}</span>
								<span className="text-xs text-primary font-medium">
									{t("modal.examples.nested.form.servicePrice")}
								</span>
							</div>
						</div>

						<div className="space-y-1.5">
							<span className="text-sm font-medium text-on-surface">
								{t("modal.examples.nested.form.notes")}
							</span>
							<div className="h-20 rounded-control border border-outline-variant bg-surface-container px-3 py-2 text-on-surface-variant text-sm">
								{t("modal.examples.nested.form.notesValue")}
							</div>
						</div>
					</div>

					<Button variant="tonal" onClick={() => setNestedInnerOpen(true)}>
						{t("modal.examples.nested.open")}
					</Button>

					<Modal
						open={nestedInnerOpen}
						onClose={() => setNestedInnerOpen(false)}
						title={t("modal.examples.nested.innerTitle")}
						primaryAction={{
							label: t("modal.actions.close"),
							onClick: () => setNestedInnerOpen(false),
						}}
					>
						<p className="text-on-surface-variant">{t("modal.examples.nested.innerBody")}</p>
					</Modal>
				</div>
			</Modal>
		</div>
	);
}
