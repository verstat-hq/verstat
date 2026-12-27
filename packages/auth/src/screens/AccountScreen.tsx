import { useTranslation } from "@verstat/i18n";
import { useSession } from "../client/use-session.js";
import { AccountPasswordCard, type AccountPasswordCardProps } from "./AccountPasswordCard.js";
import { AccountProfileCard } from "./AccountProfileCard.js";
import { AUTH_NAMESPACE } from "./locales/index.js";

export interface AccountScreenProps {
	/** A question of another part of the project at the change of the password, and what to do after it. */
	passwordQuestion?: AccountPasswordCardProps["question"];
	onPasswordChanged?: AccountPasswordCardProps["onChanged"];
	/** The sections of the other parts, under those of sign-in, such as the connected assistants. */
	children?: React.ReactNode;
}

/**
 * The screen of the account: the personal data and the change of the password. A person has one
 * account in the whole project. Its address, and the frame around it, are the project's.
 *
 * It needs the `ToastProvider` of the kit above it: "saved" is told by a toast.
 */
export function AccountScreen({
	passwordQuestion,
	onPasswordChanged,
	children,
}: AccountScreenProps): React.ReactElement | null {
	const { t } = useTranslation(AUTH_NAMESPACE);
	const { user, changePassword } = useSession();
	if (!user) return null;

	return (
		<div className="mx-auto max-w-3xl space-y-6 p-4 sm:p-6">
			<header>
				<h1 className="font-title text-page-title text-on-surface">{t("account.title")}</h1>
				<p className="mt-1 text-body text-on-surface-variant">{t("account.subtitle")}</p>
			</header>
			<div className="space-y-4">
				<AccountProfileCard user={user} />
				{changePassword && (
					<AccountPasswordCard question={passwordQuestion} onChanged={onPasswordChanged} />
				)}
				{children}
			</div>
		</div>
	);
}
