import { useTranslation } from "@verstat/i18n";
import { cn, IconButton, pressable, Tooltip } from "@verstat/ui";
import { LogOut, User } from "@verstat/ui/icons";
import { cloneElement } from "react";
import { useSession } from "../client/use-session.js";
import { AUTH_NAMESPACE } from "./locales/index.js";

/** What the tile gives to the link: its look and its content. The address and the way are the link's. */
export interface UserTileLinkProps {
	className?: string;
	"aria-label"?: string;
	children?: React.ReactNode;
}

export interface UserTileProps {
	/** The side panel is collapsed into a rail: an icon is left, which leads to the profile. */
	collapsed?: boolean;
	/**
	 * The link to the screen of the account: an element of the router of the project with no content,
	 * `<Link to="/profile" onClick={close} />`. The package knows no addresses. Without it the tile
	 * only shows who has signed in.
	 */
	profileLink?: React.ReactElement<UserTileLinkProps>;
}

/**
 * The tile of the user for a side panel and for the system menu of a phone: who has signed in, the
 * way to the profile, and the signing out.
 *
 * There is no signing out in the rail on purpose: two icons without a caption would stand side by
 * side, and a press past the profile would take the session away.
 */
export function UserTile({
	collapsed = false,
	profileLink,
}: UserTileProps): React.ReactElement | null {
	const { t } = useTranslation(AUTH_NAMESPACE);
	const { user, logout } = useSession();
	if (!user) return null;

	const name = user.name || user.email || t("account.title");
	const content = (
		<>
			<span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-primary-container text-on-primary-container">
				<User className="size-4" />
			</span>
			{!collapsed && <span className="min-w-0 flex-1 truncate text-body">{name}</span>}
		</>
	);
	const shape = cn(
		"flex min-w-0 items-center gap-2 rounded-control p-1 text-on-surface",
		!collapsed && "flex-1",
	);

	return (
		<div className={cn("flex items-center gap-1", collapsed ? "justify-center" : "px-2")}>
			<Tooltip content={collapsed ? name : undefined} side="right">
				{profileLink ? (
					cloneElement(profileLink, {
						className: cn(shape, "transition-colors hover:bg-surface-container-high"),
						"aria-label": `${t("account.title")}: ${name}`,
						children: content,
						...pressable("button"),
					})
				) : (
					<div className={shape}>{content}</div>
				)}
			</Tooltip>
			{!collapsed && (
				<IconButton
					icon={LogOut}
					label={t("session.logout")}
					size="sm"
					onClick={() => void logout()}
				/>
			)}
		</div>
	);
}
