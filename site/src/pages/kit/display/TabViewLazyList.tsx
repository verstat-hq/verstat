import { useTranslation } from "@verstat/i18n";
import { useState } from "react";

/**
 * The content of the lazy panel on the stand of `TabView`.
 *
 * A heavy block that stands on its own: the case `mount="lazy"` of a panel is there for. The label
 * of the instance shows two things at once: before the tab is first opened the block isn't there
 * at all, and after that it is the same one, however often the tabs are switched.
 */
export function TabViewLazyList(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const [instanceId] = useState(() => Math.random().toString(36).slice(2, 6));

	return (
		<div className="p-4 rounded-container bg-surface-container border border-outline-variant/30 space-y-1">
			<p className="text-sm text-on-surface">{t("tabView.lazy.title")}</p>
			{/* The label stands between a caption and a sentence of its own, not inside a sentence: so
			    the phrases of the dictionary are whole, and no markup gets into a translation. */}
			<p className="text-xs text-on-surface-variant">
				{t("tabView.lazy.instance")} <span className="font-mono text-primary">{instanceId}</span>
				{". "}
				{t("tabView.lazy.note")}
			</p>
		</div>
	);
}
