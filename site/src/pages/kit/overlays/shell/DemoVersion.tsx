import { useTranslation } from "@verstat/i18n";

export interface DemoVersionProps {
	/** The version of the application, such as `1.4.0`. */
	version: string;
}

/**
 * A placeholder of the version of the application, for the bottom of the side panel and the content
 * of the system menu: the shell doesn't know the version, and an application that shows it puts it
 * into a slot.
 */
export function DemoVersion({ version }: DemoVersionProps): React.ReactElement {
	const { t } = useTranslation("kitOverlays");

	return (
		<p className="text-center font-medium text-[10px] text-on-surface-variant">
			{t("shell.slots.version", { version })}
		</p>
	);
}
