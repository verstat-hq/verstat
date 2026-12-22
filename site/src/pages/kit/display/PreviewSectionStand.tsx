import { useTranslation } from "@verstat/i18n";
import { PreviewSection } from "@verstat/ui";
import { useMemo } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { TicketFacts } from "./preview-section/TicketFacts";
import { TicketSections } from "./preview-section/TicketSections";

/** A ticket without notes has an empty array: one reference, not a new one at every render. */
const NO_NOTES: readonly string[] = [];

export default function PreviewSectionStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "title",
				type: "input",
				label: "title",
				defaultValue: t("previewSection.sample.title"),
			},
			{
				name: "withContent",
				type: "switch",
				label: t("previewSection.controls.withContent"),
				defaultValue: true,
			},
		],
		[t],
	);

	const notes = useMemo(
		() => [t("previewSection.examples.noteCall"), t("previewSection.examples.noteCharger")],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader
				title="PreviewSection"
				lead={t("previewSection.lead")}
				component="preview-section"
			/>

			<ComponentShowcase
				title="PreviewSection"
				description={t("previewSection.description")}
				controls={controls}
				renderPreview={(props) => (
					<div className="w-full max-w-sm">
						{/* An empty title passes no prop: the section draws the content alone. */}
						<PreviewSection title={String(props.title) || undefined}>
							{props.withContent ? <TicketFacts /> : null}
						</PreviewSection>
					</div>
				)}
			/>

			<ShowcasePanel
				title={t("previewSection.examples.title")}
				lead={t("previewSection.examples.lead")}
				className="grid grid-cols-1 gap-8 sm:grid-cols-2"
			>
				<TicketSections caption={t("previewSection.examples.withNotes")} notes={notes} />
				<TicketSections caption={t("previewSection.examples.withoutNotes")} notes={NO_NOTES} />
			</ShowcasePanel>
		</div>
	);
}
