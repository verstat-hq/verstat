import { useTranslation } from "@verstat/i18n";
import { UserMenu } from "@verstat/ui";
import { LogOut, User } from "@verstat/ui/icons";
import { useSession } from "../client/use-session.js";
import { AUTH_NAMESPACE } from "./locales/index.js";

export interface UserTileProps {
	/** The side panel is collapsed into a rail: the circle is left, with the same menu. */
	collapsed?: boolean;
	/**
	 * Leads to the screen of the account: the address and the router are the project's, and so is the
	 * closing of the system menu of a phone. Without it the menu holds the signing out alone.
	 */
	onOpenAccount?: () => void;
}

/**
 * Whoever has signed in, for the side panel and for the system menu of a phone: `UserMenu` of the kit,
 * filled in from the session. The name opens a menu with the account and the signing out.
 */
export function UserTile({
	collapsed = false,
	onOpenAccount,
}: UserTileProps): React.ReactElement | null {
	const { t } = useTranslation(AUTH_NAMESPACE);
	const { user, logout } = useSession();
	if (!user) return null;

	return (
		<UserMenu
			name={user.name || user.email || t("account.title")}
			caption={user.name ? user.email : null}
			collapsed={collapsed}
			items={[
				...(onOpenAccount
					? [{ label: t("account.title"), icon: User, onSelect: onOpenAccount }]
					: []),
				{ label: t("session.logout"), icon: LogOut, onSelect: () => void logout() },
			]}
		/>
	);
}
