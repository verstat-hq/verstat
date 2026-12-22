import { useTranslation } from "@verstat/i18n";
import { useParams } from "react-router";
import { navKeys } from "../app/nav";

/**
 * A page not written yet: the label of its item of the navigation, and nothing else. The test of
 * the pages fails while one is left (`pages.test.ts`), so the site doesn't go out with one.
 */
export default function PendingPage(): React.ReactElement {
	const { t } = useTranslation("nav");
	const { workspaceId = "", moduleId = "", tabId } = useParams();
	const key = tabId ? navKeys.tab(tabId) : navKeys.module(workspaceId, moduleId);

	return (
		<article data-pending="true" className="max-w-3xl">
			<h2 className="text-2xl font-semibold text-on-surface">{t(key as never)}</h2>
		</article>
	);
}
