import { useTranslation } from "@verstat/i18n";
import { useMemo, useRef, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import {
	type UpdatePromptCall,
	UpdatePromptLauncher,
} from "./update-prompt-modal/UpdatePromptLauncher";

/** The calls of the handlers of the window of the showcase. */
interface ShowcaseCalls {
	last: UpdatePromptCall | null;
	onReload: number;
	onLater: number;
}

/** Which example called a handler. */
type ExampleName = "required" | "custom";

/**
 * An entry of the log of the examples. It keeps the example and the handler, not a ready line: the
 * line is made as it is drawn, and outlives a change of the language.
 */
interface LogEntry {
	id: number;
	example: ExampleName;
	call: UpdatePromptCall;
}

export default function UpdatePromptModalStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const [calls, setCalls] = useState<ShowcaseCalls>({ last: null, onReload: 0, onLater: 0 });
	const [log, setLog] = useState<LogEntry[]>([]);
	const nextId = useRef(0);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "title",
				type: "input",
				label: "title",
				defaultValue: "",
			},
			{
				name: "description",
				type: "input",
				label: "description",
				defaultValue: "",
			},
			{
				name: "reloadLabel",
				type: "input",
				label: "reloadLabel",
				defaultValue: "",
			},
			{
				name: "laterLabel",
				type: "input",
				label: "laterLabel",
				defaultValue: "",
			},
			{
				name: "withLater",
				type: "switch",
				label: t("updatePromptModal.controls.withLater"),
				defaultValue: true,
			},
		],
		[t],
	);

	function countCall(call: UpdatePromptCall): void {
		setCalls((prev) => ({ ...prev, last: call, [call]: prev[call] + 1 }));
	}

	/** An entry's number is given when it appears, not by its position: a new one goes first. */
	function note(example: ExampleName, call: UpdatePromptCall): void {
		nextId.current += 1;
		setLog((prev) => [{ id: nextId.current, example, call }, ...prev].slice(0, 5));
	}

	function logLine(entry: LogEntry): string {
		switch (entry.example) {
			case "required":
				return t("updatePromptModal.examples.required.log", { call: entry.call });
			case "custom":
				return t("updatePromptModal.examples.custom.log", { call: entry.call });
		}
	}

	return (
		<div className="space-y-8">
			<StandHeader
				title="UpdatePromptModal"
				lead={t("updatePromptModal.lead")}
				component="update-prompt-modal"
			/>

			{/* The live showcase */}
			<ComponentShowcase
				title="UpdatePromptModal"
				description={t("updatePromptModal.description")}
				controls={controls}
				renderPreview={(props) => (
					// An empty setting of a text passes no prop, and the window takes its own text.
					<UpdatePromptLauncher
						buttonLabel={t("updatePromptModal.preview.open")}
						title={props.title ? String(props.title) : undefined}
						description={props.description ? String(props.description) : undefined}
						reloadLabel={props.reloadLabel ? String(props.reloadLabel) : undefined}
						laterLabel={props.laterLabel ? String(props.laterLabel) : undefined}
						withLater={Boolean(props.withLater)}
						onCall={countCall}
					/>
				)}
				renderValue={() => ({
					lastCall: calls.last,
					onReloadCalls: calls.onReload,
					onLaterCalls: calls.onLater,
				})}
			/>

			{/* Ready combinations, and the log of the calls */}
			<ShowcasePanel
				title={t("updatePromptModal.examples.title")}
				lead={t("updatePromptModal.examples.lead")}
				className="space-y-4"
			>
				<div className="flex flex-wrap gap-2">
					{/* 1. Without `onLater`: there is no putting it off, one button */}
					<UpdatePromptLauncher
						buttonLabel={t("updatePromptModal.examples.required.button")}
						buttonVariant="outlined"
						withLater={false}
						onCall={(call) => note("required", call)}
					/>

					{/* 2. All four texts of its own */}
					<UpdatePromptLauncher
						buttonLabel={t("updatePromptModal.examples.custom.button")}
						buttonVariant="outlined"
						title={t("updatePromptModal.examples.custom.title")}
						description={t("updatePromptModal.examples.custom.description")}
						reloadLabel={t("updatePromptModal.examples.custom.reloadLabel")}
						laterLabel={t("updatePromptModal.examples.custom.laterLabel")}
						withLater
						onCall={(call) => note("custom", call)}
					/>
				</div>

				{log.length > 0 ? (
					<ul className="text-sm text-on-surface-variant space-y-1">
						{log.map((entry) => (
							<li key={entry.id}>{logLine(entry)}</li>
						))}
					</ul>
				) : (
					<p className="text-sm text-on-surface-variant">
						{t("updatePromptModal.examples.emptyLog")}
					</p>
				)}
			</ShowcasePanel>
		</div>
	);
}
