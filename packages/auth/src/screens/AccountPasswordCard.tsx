import { useTranslation } from "@verstat/i18n";
import { Alert, AlertDescription, Button, Card, Input, useToast } from "@verstat/ui";
import { KeyRound } from "@verstat/ui/icons";
import { useState } from "react";
import { useChangePassword } from "../client/use-change-password.js";
import { AuthErrorCode } from "../shared/error-code.js";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "../shared/limits.js";
import { AccountCardHeader } from "./AccountCardHeader.js";
import { useFocusFirstError } from "./hooks/use-focus-first-error.js";
import { AUTH_NAMESPACE } from "./locales/index.js";
import { type RequestErrorKey, requestErrorKey } from "./request-error-key.js";

/**
 * A question of another part of the project at the change of the password, such as whether to
 * disconnect what was connected under the old one.
 */
export interface PasswordQuestion {
	/** The field with the question, under the fields of the password. Its state is held by whoever asks. */
	field: React.ReactNode;
	/** The answer: it goes to the server, to whoever listens by `onPasswordChanged`. */
	options: Record<string, unknown>;
}

export interface AccountPasswordCardProps {
	question?: PasswordQuestion;
	/** The password has been changed: read again whatever the change could have disconnected. */
	onChanged?: () => void;
}

/**
 * The change of the password. The new one isn't typed twice: it can be shown instead.
 *
 * The server ends every other session of the account, and the line of the section says so.
 */
export function AccountPasswordCard({
	question,
	onChanged,
}: AccountPasswordCardProps): React.ReactElement {
	const { t } = useTranslation(AUTH_NAMESPACE);
	const toast = useToast();
	const { changePassword, isSaving } = useChangePassword();
	const { formRef, focusFirstError } = useFocusFirstError();
	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [isChecked, setIsChecked] = useState(false);
	const [isNewLeft, setIsNewLeft] = useState(false);
	/** The password that the server called wrong. Once it is corrected, the answer isn't about it. */
	const [wrongPassword, setWrongPassword] = useState<string | null>(null);
	const [failure, setFailure] = useState<RequestErrorKey | null>(null);
	const minLength = { min: PASSWORD_MIN_LENGTH };
	const isLongEnough = newPassword.length >= PASSWORD_MIN_LENGTH;

	function currentError(): string | undefined {
		if (!currentPassword) return isChecked ? t("errors.currentPasswordRequired") : undefined;
		return currentPassword === wrongPassword ? t("errors.currentPasswordInvalid") : undefined;
	}

	const isNewShown = isChecked || (isNewLeft && newPassword !== "");

	async function handleSubmit(event: React.FormEvent): Promise<void> {
		event.preventDefault();
		setIsChecked(true);
		setFailure(null);
		if (!currentPassword || !isLongEnough) {
			focusFirstError();
			return;
		}
		const error = await changePassword(currentPassword, newPassword, question?.options);
		if (!error) {
			setCurrentPassword("");
			setNewPassword("");
			setIsChecked(false);
			setIsNewLeft(false);
			toast({ text: t("account.passwordChanged"), tone: "success" });
			onChanged?.();
			return;
		}
		if (error.code === AuthErrorCode.InvalidCredentials) {
			setWrongPassword(currentPassword);
			focusFirstError();
		} else {
			setFailure(requestErrorKey(error));
		}
	}

	return (
		<Card className="space-y-5">
			<AccountCardHeader
				icon={KeyRound}
				title={t("account.security")}
				description={t("account.passwordHint")}
			/>

			<form ref={formRef} noValidate onSubmit={handleSubmit} className="space-y-4">
				<Input
					type="password"
					autoComplete="current-password"
					label={t("fields.currentPassword")}
					required
					value={currentPassword}
					onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
						setCurrentPassword(event.target.value)
					}
					errorMessage={currentError()}
				/>
				<Input
					type="password"
					autoComplete="new-password"
					label={t("fields.newPassword")}
					required
					maxLength={PASSWORD_MAX_LENGTH}
					value={newPassword}
					onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
						setNewPassword(event.target.value)
					}
					onBlur={() => setIsNewLeft(true)}
					helperText={t("fields.passwordHint", minLength)}
					errorMessage={
						isNewShown && !isLongEnough ? t("errors.passwordTooShort", minLength) : undefined
					}
				/>
				{question?.field}
				{failure && (
					<Alert variant="error">
						<AlertDescription>{t(failure)}</AlertDescription>
					</Alert>
				)}
				<div className="flex justify-end">
					<Button type="submit" variant="outlined" loading={isSaving}>
						{t("account.changePassword")}
					</Button>
				</div>
			</form>
		</Card>
	);
}
