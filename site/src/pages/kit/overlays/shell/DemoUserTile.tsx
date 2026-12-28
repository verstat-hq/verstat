import { useTranslation } from "@verstat/i18n";
import { UserMenu } from "@verstat/ui";
import { useUserItems } from "./hooks/use-user-items";

export interface DemoUserTileProps {
	/** The sidebar is collapsed into a rail: only the circle is left. */
	collapsed?: boolean;
}

/**
 * Whoever has signed in, for the slots of the shell: the bottom of the side panel and the content of
 * the system menu. `collapsed` gets here only through a slot that is a function, since a node knows
 * nothing of the rail.
 */
export function DemoUserTile({ collapsed = false }: DemoUserTileProps): React.ReactElement {
	const { t } = useTranslation("kitOverlays");
	const items = useUserItems();

	return (
		<UserMenu
			name={t("shell.slots.userName")}
			caption={t("shell.slots.userRole")}
			items={items}
			collapsed={collapsed}
		/>
	);
}
