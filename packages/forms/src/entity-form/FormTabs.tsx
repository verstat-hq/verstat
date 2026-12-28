import { type TabItem, type TabValue, TabView } from "@verstat/ui";
import { useState } from "react";
import { useEntityFormContext } from "./Field.js";

export interface FormTabsProps {
	/** The tabs. The form puts the number of errors on them itself, over their own `badge`. */
	items: TabItem[];
	/** The panels: a `<FormTabPanel id="…">` for each tab. */
	children: React.ReactNode;
	/** The one that is open at first; the first one, without it. */
	defaultTab?: string;
	className?: string;
}

/**
 * The tabs of a form. Unlike `TabView` of the kit they know of its errors: their number stands on the
 * tab, and a saving that failed opens the first tab with an error. Otherwise a person presses "Save",
 * nothing happens, and the red waits out of sight.
 *
 * It is the **failure** that opens a tab, and not an error that has appeared: while a person fills in
 * one tab, they aren't carried off to another, and every new press of "Save" shows the error again.
 */
export function FormTabs({
	items,
	children,
	defaultTab,
	className,
}: FormTabsProps): React.ReactElement {
	const { failedSaves, errorCountByLocation } = useEntityFormContext();
	const [tab, setTab] = useState<TabValue>(defaultTab ?? items[0]?.id ?? "");

	// Right in the render, and not in an effect: the focus goes into the field with an error as soon as
	// the form is drawn, and the tab has to be open by then.
	const [seenFailures, setSeenFailures] = useState(failedSaves);
	if (seenFailures !== failedSaves) {
		setSeenFailures(failedSaves);
		const [firstWithError] = errorCountByLocation.keys();
		if (firstWithError !== undefined) setTab(firstWithError);
	}

	return (
		<TabView
			items={items.map((item) => ({
				...item,
				badge: errorCountByLocation.get(String(item.id)) ?? item.badge,
			}))}
			value={tab}
			onChange={setTab}
			className={className}
		>
			{children}
		</TabView>
	);
}
