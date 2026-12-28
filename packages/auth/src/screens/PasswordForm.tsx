import { useTranslation } from "@verstat/i18n";
import { FormShell, type FormShellProps, Input, useFocusFirstError, useToast } from "@verstat/ui";
import { useRef, useState } from "react";
import { useChangePassword } from "../client/use-change-password.js";
import { useSession } from "../client/use-session.js";
import { AuthErrorCode } from "../shared/error-code.js";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "../shared/limits.js";
import { AUTH_NAMESPACE } from "./locales/index.js";
import { RequestFailure } from "./RequestFailure.js";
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

export interface PasswordFormProps extends Pick<FormShellProps, "open" | "onClose" | "onExited"> {
	question?: PasswordQuestion;
	/** The password has been changed: read again whatever the change could have disconnected. */
	onChanged?: () => void;
}

/**
 * The window where a person changes their password. The new one isn't typed twice: it can be shown
 * instead.
 *
 * The server ends every other session of the account, and the first line of the window says so.
 */
export function PasswordForm({
	question,
	onChanged,
	onClose,
	...shell
}: PasswordFormProps): React.ReactElement {
	const { t } = useTranslation(AUTH_NAMESPACE);
	const toast = useToast();
	const { user } = useSession();
	const { changePassword, isSaving } = useChangePassword();
	const { formRef, focusFirstError } = useFocusFirstError();
	const currentRef = useRef<HTMLInputElement>(null);
	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [isChecked, setIsChecked] = useState(false);
	const [isNewLeft, setIsNewLeft] = useState(false);
	/** The password that the server called wrong. Once it is corrected, the answer isn't about it. */
	const [wrongPassword, setWrongPassword] = useState<string | null>(null);
	const [failure, setFailure] = useState<RequestErrorKey | null>(null);
	const minLength = { min: PASSWORD_MIN_LENGTH };
	const isLongEnough = newPassword.length >= PASSWORD_MIN_LENGTH;
	const isNewShown = isChecked || (isNewLeft && newPassword !== "");

	function currentError(): string | undefined {
		if (!currentPassword) return isChecked ? t("errors.currentPasswordRequired") : undefined;
		return currentPassword === wrongPassword ? t("errors.currentPasswordInvalid") : undefined;
	}

	async function save(): Promise<void> {
		// Enter in the form comes past the button, which is closed while the password is being sent.
		if (isSaving) return;
		setIsChecked(true);
		setFailure(null);
		if (!currentPassword || !isLongEnough) {
			focusFirstError();
			return;
		}
		const error = await changePassword(currentPassword, newPassword, question?.options);
		if (!error) {
			onClose();
			toast({ text: t("account.passwordChanged"), tone: "success" });
			onChanged?.();
			return;
		}
		if (error.code === AuthErrorCode.InvalidCredentials) {
			setWrongPassword(currentPassword);
			currentRef.current?.focus();
			currentRef.current?.select();
		} else {
			setFailure(requestErrorKey(error));
		}
	}

	return (
		<FormShell
			{...shell}
			onClose={onClose}
			title={t("account.passwordTitle")}
			modalSize="sm"
			primaryAction={{
				label: t("account.changePassword"),
				onClick: () => void save(),
				loading: isSaving,
			}}
			secondaryAction={{ label: t("ui:cancel"), onClick: onClose, disabled: isSaving }}
		>
			{/* A form of the browser, and not the fields alone: by it a manager of passwords offers to keep
			    the new one, and the hidden name tells whose it is. */}
			<form
				ref={formRef}
				noValidate
				onSubmit={(event) => {
					event.preventDefault();
					void save();
				}}
				className="flex flex-col gap-4"
			>
				<p className="text-body text-on-surface-variant">{t("account.passwordHint")}</p>
				<input
					type="text"
					name="username"
					autoComplete="username"
					value={user?.email ?? ""}
					readOnly
					hidden
				/>
				<Input
					ref={currentRef}
					type="password"
					name="current-password"
					autoComplete="current-password"
					label={t("fields.currentPassword")}
					aria-required
					value={currentPassword}
					onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
						setCurrentPassword(event.target.value)
					}
					errorMessage={currentError()}
				/>
				<Input
					type="password"
					name="new-password"
					autoComplete="new-password"
					label={t("fields.newPassword")}
					aria-required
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
				<RequestFailure reason={failure} />
				{/* The buttons of the window stand outside the form: without one inside, Enter sends nothing. */}
				<button type="submit" hidden />
			</form>
		</FormShell>
	);
}
