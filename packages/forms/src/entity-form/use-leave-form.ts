import { useTranslation } from "@verstat/i18n";
import { useConfirm } from "@verstat/ui";
import { useCallback } from "react";
import type { EntityFormApi } from "./use-entity-form.js";

/**
 * Leave a form without saving it: with something to lose, it asks first, and otherwise closes at once.
 *
 * In a window `EntityFormShell` takes care of it. The hook is for a form that has a "Cancel" of its
 * own, on a page or in a window of the project.
 *
 * The button "Back" of the browser and the menu ask nothing: the router of the application holds the
 * navigation, and only it can stop it. `form.isDirty` tells it whether to.
 */
export function useLeaveForm(form: EntityFormApi): () => Promise<void> {
	const { t } = useTranslation("forms");
	const confirm = useConfirm();
	const { isDirty, close } = form;

	return useCallback(async () => {
		if (isDirty) {
			const agreed = await confirm({
				title: t("leave.title"),
				description: t("leave.text"),
				confirmLabel: t("leave.confirm"),
				cancelLabel: t("leave.stay"),
			});
			if (!agreed) return;
		}
		close();
	}, [isDirty, close, confirm, t]);
}
