import { useTranslation } from "@verstat/i18n";
import { sourceUrl } from "../../../../app/site";
import { ExternalLink } from "../../../../article/ExternalLink";

export interface DocumentLinkProps {
	/** The document of the kit, from `packages/ui/docs/`, with an anchor if needed: `ui.md#the-tokens`. */
	document: string;
}

/**
 * The link of a page of the foundations to the document of the kit it rests on, as this build has
 * it. Such a page shows no component, so its header has no link of its own: this line stands under
 * it.
 */
export function DocumentLink({ document }: DocumentLinkProps): React.ReactElement {
	const { t } = useTranslation("showcase");

	return (
		<p className="mt-2 text-sm">
			<ExternalLink href={sourceUrl(`packages/ui/docs/${document}`, "ui")}>
				{t("document")}
			</ExternalLink>
		</p>
	);
}
