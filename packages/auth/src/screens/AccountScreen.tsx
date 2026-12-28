import { useTranslation } from "@verstat/i18n";
import { Button, SettingsRow, SettingsSection, useOverlayState } from "@verstat/ui";
import { useState } from "react";
import { useSession } from "../client/use-session.js";
import { AccountProfileCard } from "./AccountProfileCard.js";
import { AUTH_NAMESPACE } from "./locales/index.js";
import { PasswordForm, type PasswordFormProps } from "./PasswordForm.js";

export interface AccountScreenProps {
	/** A question of another part of the project at the change of the password, and what to do after it. */
	passwordQuestion?: PasswordFormProps["question"];
	onPasswordChanged?: PasswordFormProps["onChanged"];
	/** The sections of the other parts, under those of sign-in, such as the connected assistants. */
	children?: React.ReactNode;
}

/**
 * The screen of the account: who the person is, the password and the signing out. A person has one
 * account in the whole project. Its address, and the frame around it with its padding, are the project's.
 *
 * It needs the `ToastProvider` of the kit above it: "saved" is told by a toast.
 */
export function AccountScreen({
	passwordQuestion,
	onPasswordChanged,
	children,
}: AccountScreenProps): React.ReactElement | null {
	const { t } = useTranslation(AUTH_NAMESPACE);
	const { user, changePassword, logout } = useSession();
	const passwordForm = useOverlayState();
	const [isLeaving, setIsLeaving] = useState(false);
	if (!user) return null;

	function leave(): void {
		setIsLeaving(true);
		void logout();
	}

	return (
		<div className="flex max-w-3xl flex-col gap-4">
			<h1 className="font-title text-page-title text-on-surface">{t("account.title")}</h1>
			<AccountProfileCard user={user} />
			<SettingsSection title={t("account.security")}>
				{changePassword && (
					<SettingsRow
						title={t("fields.password")}
						description={t("account.passwordText")}
						action={
							<Button variant="outlined" onClick={() => passwordForm.open()}>
								{t("account.change")}
							</Button>
						}
					/>
				)}
				<SettingsRow
					title={t("account.leaving")}
					description={t("account.leavingText")}
					action={
						<Button variant="outlined" loading={isLeaving} onClick={leave}>
							{t("session.logout")}
						</Button>
					}
				/>
			</SettingsSection>
			{children}
			{passwordForm.canRender && (
				<PasswordForm
					question={passwordQuestion}
					onChanged={onPasswordChanged}
					open={passwordForm.isActive}
					onClose={passwordForm.close}
					onExited={passwordForm.onExited}
				/>
			)}
		</div>
	);
}
