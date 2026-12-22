import { useTranslation } from "@verstat/i18n";
import { Search } from "@verstat/ui/icons";

/**
 * A placeholder of a line of a search, for the content of the system menu: it looks like a field
 * and searches nothing. The shell draws no search: an application that searches puts its line into
 * the menu.
 */
export function DemoSearchField(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");

	return (
		<div className="flex w-full items-center gap-2 rounded-control border border-outline-variant bg-surface-container px-3 py-2.5 text-on-surface-variant text-xs">
			<Search className="size-4 shrink-0" aria-hidden="true" />
			<span className="truncate">{t("shell.slots.searchPlaceholder")}</span>
		</div>
	);
}
