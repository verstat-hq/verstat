import { useTranslation } from "@verstat/i18n";
import { pressable } from "@verstat/ui";
import { ChevronDown, Database, Loader2 } from "@verstat/ui/icons";
import { useFilterSummaryText } from "./use-filter-value-text.js";
import type { GlobalFilterItem } from "./view-types.js";

export interface GlobalFilterSummaryProps {
	/** The filters in the order they are declared. */
	items: readonly GlobalFilterItem[];
	/** The applied values, those the reading was made by. The summary knows no draft. */
	values: Readonly<Record<string, unknown>>;
	/** The filters are being prepared, or the records are being read. */
	isBusy: boolean;
	/** The only thing the summary tells: it was pressed. */
	onClick: () => void;
}

/**
 * The summary of the global filters, for a narrow screen: what is chosen, in one line.
 *
 * It changes nothing and decides nothing: it shows the applied values, and takes a press. What
 * opens by the press, the sheet of the filters, is known by whoever placed the summary.
 *
 * It is the same strip with a background of its own as the panel: the icon "loaded", what is chosen
 * in one line with an ellipsis, and a spinner while something is read. The line has only the names,
 * "Last 30 days", without the dates. The dates are seen in the sheet.
 */
export function GlobalFilterSummary({
	items,
	values,
	isBusy,
	onClick,
}: GlobalFilterSummaryProps): React.ReactElement {
	const { t } = useTranslation("dataset");
	const summaryText = useFilterSummaryText();
	const summary = summaryText(items, values);

	return (
		<button
			type="button"
			aria-haspopup="dialog"
			aria-busy={isBusy}
			aria-label={
				isBusy
					? t("globalFilters.summaryLoading", { summary })
					: t("globalFilters.summary", { summary })
			}
			onClick={onClick}
			className="flex min-h-touch w-full min-w-0 items-center gap-2.5 rounded-container bg-tertiary-container/50 px-3 py-1.5 text-left text-on-tertiary-container"
			{...pressable("button")}
		>
			<Database aria-hidden className="h-[1.125rem] w-[1.125rem] shrink-0" />
			<span className="min-w-0 flex-1 truncate font-semibold text-body">{summary}</span>
			{isBusy && (
				<Loader2 aria-hidden className="h-[1.125rem] w-[1.125rem] shrink-0 animate-spin" />
			)}
			<ChevronDown aria-hidden className="h-4 w-4 shrink-0" />
		</button>
	);
}
