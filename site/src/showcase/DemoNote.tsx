import { useTranslation } from "@verstat/i18n";
import { demoUrl } from "../app/links";
import { ExternalLink } from "../article/ExternalLink";

/** The line under the header of a group of components, with the way to where they work together. */
export function DemoNote(): React.ReactElement {
	const { t } = useTranslation("showcase");

	return (
		<p className="mt-2 text-on-surface-variant">
			{t("demo")} <ExternalLink href={demoUrl()}>{t("openDemo")}</ExternalLink>
		</p>
	);
}
