import { useTranslation } from "@verstat/i18n";
import { Search } from "@verstat/ui/icons";

/**
 * A placeholder of the button of a search, for the right part of the header of a phone: it looks
 * like a magnifier and searches nothing. The shell draws no search: an application that searches
 * puts its button into that slot.
 */
export function DemoSearchButton(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");

	return (
		<div
			className="flex size-10 shrink-0 items-center justify-center rounded-control text-on-surface-variant"
			title={t("shell.slots.search")}
		>
			<Search className="size-5" aria-hidden="true" />
		</div>
	);
}
