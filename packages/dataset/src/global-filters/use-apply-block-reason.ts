import { useTranslation } from "@verstat/i18n";
import type { GlobalFilterEditorProps } from "./view-types.js";

/**
 * Why "Apply" can't be pressed now, in words for the tooltip of the button. `undefined`, it can.
 *
 * There are three reasons: the filters are still being prepared, they couldn't be prepared at all,
 * or a required one is empty.
 */
export function useApplyBlockReason({
	items,
	values,
	isReady,
	isFailed,
	canApply,
}: Pick<GlobalFilterEditorProps, "items" | "values" | "isReady" | "isFailed" | "canApply">):
	| string
	| undefined {
	const { t } = useTranslation("dataset");
	if (canApply) return undefined;
	if (!isReady) return isFailed ? t("globalFilters.failed") : t("globalFilters.preparing");

	const missing = items.filter((item) => item.required && values[item.key] == null);
	if (missing.length === 0) return undefined;
	return t("globalFilters.fillRequired", {
		fields: missing.map((item) => item.label).join(", "),
	});
}
