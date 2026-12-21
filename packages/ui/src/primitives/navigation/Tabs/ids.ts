import type { TabValue } from "./Tabs.js";

/**
 * The ids that tie a button to its panel.
 *
 * They live in a file of their own because two parties compute them: the strip sets
 * `aria-controls`, and the panel its `id` and `aria-labelledby`. The format of the string
 * has to be one for both, or the link silently falls apart: the markup stays valid, and a
 * screen reader no longer finds the panel.
 */

export function tabButtonId(baseId: string, tabId: TabValue): string {
	return `${baseId}-tab-${tabId}`;
}

export function tabPanelId(baseId: string, tabId: TabValue): string {
	return `${baseId}-panel-${tabId}`;
}
