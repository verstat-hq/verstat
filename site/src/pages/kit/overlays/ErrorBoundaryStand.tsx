import { useTranslation } from "@verstat/i18n";
import { DefaultErrorFallback, ErrorBoundary, pressable } from "@verstat/ui";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { StandNotes } from "../../../showcase/StandNotes";

// One sample for both languages: code is not translated.
const SETUP_CODE = `import { ErrorBoundary } from "@verstat/ui";

// at the root of the application, with the product's own reload and reset
<ErrorBoundary
  onReload={() => window.location.assign("/")}
  onResetCache={() => void resetApplication()}
>
  <App />
</ErrorBoundary>`;

/** A component that fails on command: the catching of an error of rendering is checked on it. */
function ProblematicComponent({ shouldCrash }: { shouldCrash: boolean }): React.ReactElement {
	const { t } = useTranslation("kitOverlays");

	if (shouldCrash) {
		// The message goes to the console, not to the screen: the fallback is drawn instead.
		throw new Error("Simulated component crash inside ErrorBoundary");
	}

	return (
		<div className="p-4 rounded-container bg-surface-container border border-outline-variant text-on-surface">
			<p className="text-sm">{t("errorBoundary.crashTest.working")}</p>
		</div>
	);
}

/** A setting of a text left empty passes no prop, and the fallback takes the kit's own text. */
function textOf(value: unknown): string | undefined {
	return value ? String(value) : undefined;
}

export default function ErrorBoundaryStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const [shouldCrash, setShouldCrash] = useState(false);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "title",
				type: "input",
				label: "title",
				defaultValue: t("errorBoundary.sample.title"),
			},
			{
				name: "description",
				type: "input",
				label: "description",
				defaultValue: t("errorBoundary.sample.description"),
			},
			{
				name: "reloadLabel",
				type: "input",
				label: "reloadLabel",
				defaultValue: t("errorBoundary.sample.reloadLabel"),
			},
			{
				name: "resetLabel",
				type: "input",
				label: "resetLabel",
				defaultValue: t("errorBoundary.sample.resetLabel"),
			},
			// The reset is the product's: without its handler, the fallback has no reset button.
			{ name: "onResetCache", type: "switch", label: "onResetCache", defaultValue: true },
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader
				title="ErrorBoundary"
				lead={t("errorBoundary.lead")}
				component="error-boundary"
			/>

			<ComponentShowcase
				title="DefaultErrorFallback"
				description={t("errorBoundary.description")}
				controls={controls}
				renderPreview={(props) => (
					<DefaultErrorFallback
						title={textOf(props.title)}
						description={textOf(props.description)}
						reloadLabel={textOf(props.reloadLabel)}
						resetLabel={textOf(props.resetLabel)}
						onReload={() => alert(t("errorBoundary.alerts.reload"))}
						onResetCache={
							props.onResetCache ? () => alert(t("errorBoundary.alerts.resetCache")) : undefined
						}
					/>
				)}
			/>

			<ShowcasePanel
				title={t("errorBoundary.crashTest.title")}
				lead={t("errorBoundary.crashTest.lead")}
				className="space-y-4"
			>
				<button
					type="button"
					{...pressable("button")}
					onClick={() => setShouldCrash((prev) => !prev)}
					className="px-4 py-2 rounded-control bg-error text-on-error font-medium text-sm hover:opacity-90 transition-opacity"
				>
					{shouldCrash ? t("errorBoundary.crashTest.reset") : t("errorBoundary.crashTest.trigger")}
				</button>

				{/* The boundary doesn't leave the state of an error by itself: a change of the key builds it
				    anew. Without the key, the button of the return would change its label, and the fallback
				    would stay. */}
				<ErrorBoundary
					key={shouldCrash ? "crashed" : "working"}
					fallback={
						<DefaultErrorFallback
							title={t("errorBoundary.crashTest.caughtTitle")}
							description={t("errorBoundary.crashTest.caughtDescription")}
							onReload={() => setShouldCrash(false)}
						/>
					}
				>
					<ProblematicComponent shouldCrash={shouldCrash} />
				</ErrorBoundary>
			</ShowcasePanel>

			<StandNotes
				title={t("errorBoundary.notes.title")}
				notes={[
					t("errorBoundary.notes.fallback"),
					t("errorBoundary.notes.reset"),
					t("errorBoundary.notes.reload"),
					t("errorBoundary.notes.root"),
				]}
				code={SETUP_CODE}
			/>
		</div>
	);
}
