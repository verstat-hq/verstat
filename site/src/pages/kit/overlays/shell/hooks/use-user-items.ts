import { useTranslation } from "@verstat/i18n";
import { type MenuItem, useToast } from "@verstat/ui";
import { LogOut, User } from "@verstat/ui/icons";
import { useMemo } from "react";

/** What stands in the menu of a person on the stands of the shell: each item answers by a toast. */
export function useUserItems(): MenuItem[] {
	const { t } = useTranslation("kitOverlays");
	const toast = useToast();

	return useMemo(
		() => [
			{
				label: t("shell.slots.account"),
				icon: User,
				onSelect: () => toast(t("shell.slots.account")),
			},
			{
				label: t("shell.slots.signOut"),
				icon: LogOut,
				onSelect: () => toast(t("shell.slots.signOut")),
			},
		],
		[t, toast],
	);
}
