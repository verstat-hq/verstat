import { useTranslation } from "@verstat/i18n";
import { Alert, AlertDescription } from "@verstat/ui";
import { isPublished } from "../../app/site";
import { InlineText } from "../../article/InlineText";

/**
 * The line at the top of the pages of the contract while it isn't on npm: the pages describe it as
 * it is in the repository, and nobody can install it yet. It goes away by itself with the release
 * that publishes the package.
 */
export function UnpublishedNote(): React.ReactElement | null {
	const { t } = useTranslation("common");
	if (isPublished("contract")) return null;

	return (
		<Alert role="note">
			<AlertDescription>
				<InlineText text={t("notPublished", { name: "contract" })} />
			</AlertDescription>
		</Alert>
	);
}
