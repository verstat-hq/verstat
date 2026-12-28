import { useTranslation } from "@verstat/i18n";
import { Button } from "@verstat/ui";
import { useRef } from "react";
import type { LocalFilters } from "./use-local-filters.js";

export interface LocalFilterCountProps<TItem> {
	filters: LocalFilters<TItem>;
	/** The count itself: for a button beside it that goes away with its press, to leave the focus here. */
	countRef?: React.RefObject<HTMLSpanElement | null>;
}

/**
 * The line of the count under the filters: "Total: N", and with anything narrowed "Showing X of N",
 * with a reset beside it. A search narrows too, and when nothing else does, the reset speaks of it.
 *
 * The count lives here, and not in the strip of the global filters or in the line of the totals: in
 * the strip it would repeat this line, and in the totals it would have to be decided each time
 * which column it stands under.
 *
 * The line is of one height with the button and without it: nothing jumps when the reset appears.
 */
export function LocalFilterCount<TItem>({
	filters,
	countRef,
}: LocalFilterCountProps<TItem>): React.ReactElement {
	const { t } = useTranslation("dataset");
	const total = filters.items.length;
	const ownRef = useRef<HTMLSpanElement>(null);
	const count = countRef ?? ownRef;

	const reset = (): void => {
		filters.reset();
		// The button goes away with what it took off, and would take the focus along.
		count.current?.focus();
	};

	return (
		<div className="flex min-h-8 items-center gap-2 text-on-surface-variant text-body">
			<span ref={count} role="status" tabIndex={-1} className="outline-none">
				{filters.isFiltered
					? t("localFilters.shown", { shown: filters.visible.length, total })
					: t("localFilters.total", { total })}
			</span>
			{filters.isFiltered && (
				<Button variant="text" size="sm" onClick={reset}>
					{filters.activeCount === 0 ? t("localFilters.resetSearch") : t("localFilters.reset")}
				</Button>
			)}
		</div>
	);
}
