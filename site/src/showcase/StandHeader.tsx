import { useTranslation } from "@verstat/i18n";
import { componentChecklist, componentDocument } from "../app/links";
import { ExternalLink } from "../article/ExternalLink";

export interface StandHeaderProps {
	title: string;
	/** One or two sentences under the title. A node, when the line holds names from code. */
	lead: React.ReactNode;
	/**
	 * The component of the kit the stand shows, by the name of its document, such as `date-picker`:
	 * the header then links to its document and to its checklist of manual testing, if it has one,
	 * at the sources of this build.
	 */
	component?: string;
}

/** The header of a page: the name of the component or of the topic, and one sentence on why it is there. */
export function StandHeader({ title, lead, component }: StandHeaderProps): React.ReactElement {
	const { t } = useTranslation("showcase");
	const checklist = component ? componentChecklist(component) : undefined;

	return (
		<div>
			<h2 className="font-title text-page-title text-on-surface mb-1">{title}</h2>
			<p className="text-on-surface-variant">{lead}</p>
			{component && (
				<p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
					<ExternalLink href={componentDocument(component)}>{t("document")}</ExternalLink>
					{checklist && <ExternalLink href={checklist}>{t("checklist")}</ExternalLink>}
				</p>
			)}
		</div>
	);
}
