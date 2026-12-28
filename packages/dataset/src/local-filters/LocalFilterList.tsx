import { useTranslation } from "@verstat/i18n";
import { cn, Input, pressable } from "@verstat/ui";
import { ChevronRight, Search } from "@verstat/ui/icons";
import { useEffect, useRef, useState } from "react";
import type { LocalFilterItem } from "./items.js";

export interface LocalFilterListProps {
	/** Every filter, in the order they are declared. */
	items: readonly LocalFilterItem[];
	/** What is chosen in a filter, as a ready text. Empty, nothing is. */
	summaryOf: (item: LocalFilterItem) => string;
	/** Whether anything is chosen: such a filter stands out in the list. */
	isChosen: (item: LocalFilterItem) => boolean;
	/** A filter was pressed: open its contents. */
	onOpen: (field: string) => void;
	/**
	 * Where the summary stands: in the line, to the right of the name, in the popover of a wide
	 * screen, or as a second line under it, in the sheet of a phone.
	 */
	layout: "inline" | "stacked";
	/** Which filter the person came back from: the focus goes to its line, instead of being lost. */
	returnedFrom?: string | null;
}

/**
 * The list of the filters with a search in it, the first view of the frame, both in the popover
 * "Add filter" and in the sheet "Filters".
 *
 * There may be a dozen or two of filters, so they have to be searched like the records. The search
 * goes by the name of a filter; its text is kept by the list, since nobody else needs it, and is
 * gone when the list is closed.
 */
export function LocalFilterList({
	items,
	summaryOf,
	isChosen,
	onOpen,
	layout,
	returnedFrom = null,
}: LocalFilterListProps): React.ReactElement {
	const { t } = useTranslation("dataset");
	const [query, setQuery] = useState("");

	const returned = useRef<HTMLButtonElement>(null);
	useEffect(() => returned.current?.focus(), []);

	const needle = query.trim().toLowerCase();
	const found = needle ? items.filter((item) => item.label.toLowerCase().includes(needle)) : items;

	return (
		<div className="flex min-h-0 flex-1 flex-col gap-1.5">
			<Input
				aria-label={t("localFilters.findFilter")}
				placeholder={t("localFilters.findFilter")}
				leadingIcon={<Search className="h-4 w-4" />}
				autoCorrect="off"
				spellCheck={false}
				clearable
				value={query}
				onChange={(event) => setQuery(event.target.value)}
			/>

			{/* The place is always there: a screen reader won't read a status that appears together
			    with its text. */}
			<p
				role="status"
				className={cn("text-body text-on-surface-variant", found.length === 0 && "px-2 py-1.5")}
			>
				{found.length === 0 ? t("localFilters.noMatches") : ""}
			</p>

			<ul className="flex min-h-0 flex-1 flex-col gap-px overflow-y-auto">
				{found.map((item) => {
					const summary = summaryOf(item);

					return (
						<li key={item.field}>
							<button
								ref={item.field === returnedFrom ? returned : undefined}
								type="button"
								onClick={() => onOpen(item.field)}
								className={cn(
									"flex min-h-control w-full items-center gap-2.5 rounded-control px-2 py-1.5 text-left text-on-surface text-body",
									"transition-colors hover:bg-surface-hover",
								)}
								{...pressable("item")}
							>
								{layout === "stacked" ? (
									<span className="flex min-w-0 flex-1 flex-col">
										<span className={cn(isChosen(item) && "font-semibold")}>{item.label}</span>
										<span className="truncate text-caption text-on-surface-variant">{summary}</span>
									</span>
								) : (
									<>
										<span
											className={cn("min-w-0 flex-1 truncate", isChosen(item) && "font-semibold")}
										>
											{item.label}
										</span>
										{summary && (
											<span className="shrink-0 font-semibold text-caption text-primary">
												{summary}
											</span>
										)}
									</>
								)}
								<ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-on-surface-variant" />
							</button>
						</li>
					);
				})}
			</ul>
		</div>
	);
}
