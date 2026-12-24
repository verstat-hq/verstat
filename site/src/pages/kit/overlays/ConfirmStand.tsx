import { useTranslation } from "@verstat/i18n";
import { Button, useConfirm } from "@verstat/ui";
import { useMemo, useRef, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { LONG_LINK } from "./long-link";

/**
 * The preview of the showcase. No provider is put here: one already stands above the whole
 * application, and the stand uses what the screens use.
 */
function ConfirmPreview({ props }: { props: Record<string, unknown> }): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const confirm = useConfirm();
	const [answer, setAnswer] = useState<boolean | null>(null);

	async function ask(): Promise<void> {
		setAnswer(
			await confirm({
				title: String(props.title),
				description: props.description ? String(props.description) : undefined,
				confirmLabel: String(props.confirmLabel),
				tone: props.tone as "danger" | "neutral",
			}),
		);
	}

	return (
		<div className="flex flex-col gap-3 items-center">
			<Button variant="filled" onClick={() => void ask()}>
				{t("confirm.preview.ask")}
			</Button>

			{/* The answer is shown as a value, not as "deleted": the point of the primitive is that it
			    returns a decision, and the caller does something with it. */}
			<p className="text-sm text-on-surface-variant">
				{answer === null
					? t("confirm.preview.noAnswer")
					: answer
						? t("confirm.preview.agreed")
						: t("confirm.preview.declined")}
			</p>
		</div>
	);
}

/** Which question of the scenarios gave the answer. */
type ScenarioQuestion = "withDescription" | "neutral" | "longWord" | "first" | "second";

/**
 * An entry of the log. It keeps what was asked and what was answered, not a ready line: the line is
 * made as it is drawn, and outlives a change of the language.
 */
interface LogEntry {
	id: number;
	question: ScenarioQuestion;
	agreed: boolean;
}

export default function ConfirmStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const confirm = useConfirm();
	const [log, setLog] = useState<LogEntry[]>([]);
	const nextId = useRef(0);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "title",
				type: "input",
				label: "title",
				defaultValue: t("confirm.sample.title"),
			},
			{
				name: "description",
				type: "input",
				label: "description",
				defaultValue: "",
			},
			{
				name: "confirmLabel",
				type: "input",
				label: "confirmLabel",
				defaultValue: t("confirm.sample.confirmLabel"),
			},
			{
				name: "tone",
				type: "select",
				label: "tone",
				options: ["danger", "neutral"],
				defaultValue: "danger",
			},
		],
		[t],
	);

	/**
	 * An entry gets its number when it appears, not its position when drawn. The lines of the log
	 * repeat word for word, and a new one goes first and shifts the rest: by position, React would
	 * take a shifted line for the same one.
	 */
	function note(question: ScenarioQuestion, agreed: boolean): void {
		nextId.current += 1;
		setLog((prev) => [{ id: nextId.current, question, agreed }, ...prev].slice(0, 5));
	}

	function logLine(entry: LogEntry): string {
		const answer = String(entry.agreed);

		switch (entry.question) {
			case "withDescription":
				return t("confirm.scenarios.withDescription.log", { answer });
			case "neutral":
				return t("confirm.scenarios.neutral.log", { answer });
			case "longWord":
				return t("confirm.scenarios.longWord.log", { answer });
			case "first":
				return t("confirm.scenarios.twoInRow.firstLog", { answer });
			case "second":
				return t("confirm.scenarios.twoInRow.secondLog", { answer });
		}
	}

	return (
		<div className="space-y-8">
			<StandHeader title="Confirm" lead={t("confirm.lead")} component="confirm" />

			<ComponentShowcase
				title="Confirm"
				description={t("confirm.description")}
				controls={controls}
				renderPreview={(props) => <ConfirmPreview props={props} />}
			/>

			<ShowcasePanel
				title={t("confirm.scenarios.title")}
				lead={t("confirm.scenarios.lead")}
				className="space-y-4"
			>
				<div className="flex flex-wrap gap-2">
					<Button
						variant="outlined"
						onClick={() =>
							void confirm({
								title: t("confirm.scenarios.withDescription.title"),
								description: t("confirm.scenarios.withDescription.description"),
								confirmLabel: t("confirm.scenarios.withDescription.confirmLabel"),
							}).then((agreed) => note("withDescription", agreed))
						}
					>
						{t("confirm.scenarios.withDescription.button")}
					</Button>

					<Button
						variant="outlined"
						onClick={() =>
							void confirm({
								title: t("confirm.scenarios.neutral.title"),
								confirmLabel: t("confirm.scenarios.neutral.confirmLabel"),
								tone: "neutral",
							}).then((agreed) => note("neutral", agreed))
						}
					>
						{t("confirm.scenarios.neutral.button")}
					</Button>

					<Button
						variant="outlined"
						onClick={() =>
							void confirm({
								title: t("confirm.scenarios.longWord.title", { link: LONG_LINK }),
								description: t("confirm.scenarios.longWord.description", { link: LONG_LINK }),
								confirmLabel: t("confirm.scenarios.longWord.confirmLabel"),
							}).then((agreed) => note("longWord", agreed))
						}
					>
						{t("confirm.scenarios.longWord.button")}
					</Button>

					<Button
						variant="outlined"
						onClick={() => {
							// Two questions in a row: the first is closed with a refusal, since the two
							// can't be shown at once.
							void confirm({ title: t("confirm.scenarios.twoInRow.firstTitle") }).then((agreed) =>
								note("first", agreed),
							);
							void confirm({ title: t("confirm.scenarios.twoInRow.secondTitle") }).then((agreed) =>
								note("second", agreed),
							);
						}}
					>
						{t("confirm.scenarios.twoInRow.button")}
					</Button>
				</div>

				{log.length > 0 && (
					<ul className="text-sm text-on-surface-variant space-y-1">
						{log.map((entry) => (
							<li key={entry.id}>{logLine(entry)}</li>
						))}
					</ul>
				)}
			</ShowcasePanel>
		</div>
	);
}
