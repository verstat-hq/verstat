import { useTranslation } from "@verstat/i18n";
import { PreviewSection } from "@verstat/ui";
import { TicketFacts } from "./TicketFacts";
import { TicketNotes } from "./TicketNotes";

export interface TicketSectionsProps {
	/** The caption above the column: which ticket it is. */
	caption: string;
	/** The notes of the ticket; an empty array means it has none. */
	notes: readonly string[];
}

/**
 * The body of the preview of a ticket: three sections in a column, with the same distance that
 * `PreviewShell` gives. The markup is one for both tickets of the example: the section of the notes
 * is written without a condition, and disappears by itself when its block draws nothing.
 */
export function TicketSections({ caption, notes }: TicketSectionsProps): React.ReactElement {
	const { t } = useTranslation("kitDisplay");

	return (
		<div className="flex flex-col gap-3">
			<p className="font-semibold text-on-surface-variant text-xs uppercase tracking-wider">
				{caption}
			</p>
			<div className="space-y-6 rounded-container border border-outline-variant p-4">
				<PreviewSection title={t("previewSection.examples.general")}>
					<TicketFacts />
				</PreviewSection>
				<PreviewSection title={t("previewSection.examples.notes")}>
					<TicketNotes notes={notes} />
				</PreviewSection>
				<PreviewSection title={t("previewSection.examples.work")}>
					<p className="text-on-surface text-sm">{t("previewSection.examples.workValue")}</p>
				</PreviewSection>
			</div>
		</div>
	);
}
