import { useTranslation } from "@verstat/i18n";
import { componentChecklist } from "../../../../app/links";
import { sourceUrl } from "../../../../app/site";
import { ExternalLink } from "../../../../article/ExternalLink";

export interface DocumentLinkProps {
	/** The document of the kit, from `packages/ui/docs/`, with an anchor if needed: `ui.md#the-tokens`. */
	document: string;
	/** The checklist of manual testing of what the page shows, by the name of its file, if it has one. */
	checklist?: string;
}

/**
 * The link of a page of the foundations to the document of the kit it rests on, as this build has
 * it. Such a page shows no component, so its header has no link of its own: this line stands under
 * it.
 */
export function DocumentLink({ document, checklist }: DocumentLinkProps): React.ReactElement {
	const { t } = useTranslation("showcase");
	const checklistUrl = checklist ? componentChecklist(checklist) : undefined;

	return (
		<p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
			<ExternalLink href={sourceUrl(`packages/ui/docs/${document}`)}>{t("document")}</ExternalLink>
			{checklistUrl && <ExternalLink href={checklistUrl}>{t("checklist")}</ExternalLink>}
		</p>
	);
}
