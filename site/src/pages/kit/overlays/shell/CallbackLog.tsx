import { useTranslation } from "@verstat/i18n";
import { CodeBlock } from "../../../../article/CodeBlock";
import { ShowcasePanel } from "../../../../showcase/ShowcasePanel";

export interface CallbackLogProps {
	/** The entries of the log, the newest first (`useCallbackLog`). */
	entries: readonly string[];
}

/** The log of callbacks under a showcase: what the component called in the application, and with what. */
export function CallbackLog({ entries }: CallbackLogProps): React.ReactElement {
	const { t } = useTranslation("kitOverlays");

	return (
		<ShowcasePanel title={t("shell.log.title")} lead={t("shell.log.lead")}>
			{entries.length > 0 ? (
				<CodeBlock code={entries.join("\n")} />
			) : (
				<p className="text-on-surface-variant text-sm">{t("shell.log.empty")}</p>
			)}
		</ShowcasePanel>
	);
}
