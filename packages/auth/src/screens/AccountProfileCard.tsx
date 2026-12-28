import { useTranslation } from "@verstat/i18n";
import { Avatar, Button, Card, useDateFormatter, useOverlayState } from "@verstat/ui";
import type { SessionUser } from "../client/session-port.js";
import { useSession } from "../client/use-session.js";
import { AUTH_NAMESPACE } from "./locales/index.js";
import { NameForm } from "./NameForm.js";

export interface AccountProfileCardProps {
	user: SessionUser;
}

/**
 * Who the person is: the initials, the name, the email and the date of the registration. The name is
 * changed in a window.
 *
 * The email can't be changed: a person signs in by it, and changing it takes a confirmation, which
 * there isn't. With a server that doesn't change the name either, there is no button.
 */
export function AccountProfileCard({ user }: AccountProfileCardProps): React.ReactElement {
	const { t } = useTranslation(AUTH_NAMESPACE);
	const { formatDate } = useDateFormatter();
	const { updateProfile } = useSession();
	const nameForm = useOverlayState();
	const name = user.name || user.email || t("account.title");

	return (
		<Card padding="lg" className="flex flex-wrap items-center gap-4">
			<Avatar name={name} size="lg" />
			<div className="min-w-0 flex-1 basis-48">
				<h2 className="wrap-anywhere font-title text-card-title text-on-surface">{name}</h2>
				{user.name && user.email && (
					<p className="wrap-anywhere text-body text-on-surface-variant">{user.email}</p>
				)}
				{user.createdAt && (
					<p className="text-caption text-on-surface-variant">
						{t("account.since", { date: formatDate(user.createdAt) })}
					</p>
				)}
			</div>
			{updateProfile && (
				<Button variant="outlined" className="max-sm:w-full" onClick={() => nameForm.open()}>
					{t("account.edit")}
				</Button>
			)}
			{nameForm.canRender && (
				<NameForm
					name={user.name ?? ""}
					open={nameForm.isActive}
					onClose={nameForm.close}
					onExited={nameForm.onExited}
				/>
			)}
		</Card>
	);
}
