import { ApiError } from "@verstat/api-client";
import { useTranslation } from "@verstat/i18n";
import { Alert, AlertDescription, Button, Card, Input } from "@verstat/ui";
import { useState } from "react";
import { useSession } from "../client/use-session.js";
import { AuthErrorCode } from "../shared/error-code.js";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "../shared/limits.js";
import { authCredentialsSchema } from "../shared/schemas.js";
import { useFocusFirstError } from "./hooks/use-focus-first-error.js";
import { AUTH_NAMESPACE } from "./locales/index.js";
import { type RequestErrorKey, requestErrorKey } from "./request-error-key.js";

export interface LoginScreenProps {
	/** The line under the title: what this application is. */
	subtitle?: string;
	/** Under the form, inside the card: another way to sign in, or a quick one for a developer. */
	extra?: React.ReactNode;
	/** At the bottom of the page: the name and the version of the application. */
	footer?: React.ReactNode;
}

const isEmail = (value: string): boolean =>
	authCredentialsSchema.shape.email.safeParse(value).success;

/**
 * Signing in and registering, on one page. It stands in place of a closed screen, and not at an
 * address of its own: after signing in, a person stays where they were going.
 *
 * **The form checks, and not the browser.** An empty field is marked when the button is pressed, a
 * wrong email when the person has left the field, and a corrected error goes away at once. The button
 * is never disabled: a disabled one doesn't tell what is missing.
 *
 * With a server that can't register anybody, or has closed it, there is no way to the registration.
 */
export function LoginScreen({ subtitle, extra, footer }: LoginScreenProps): React.ReactElement {
	const { t } = useTranslation(AUTH_NAMESPACE);
	const { login, register, isExpired } = useSession();
	const { formRef, focusFirstError } = useFocusFirstError();

	const [isRegistering, setIsRegistering] = useState(false);
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	/** The button has been pressed: it is time to show the empty fields. */
	const [isChecked, setIsChecked] = useState(false);
	const [isEmailLeft, setIsEmailLeft] = useState(false);
	const [isPasswordLeft, setIsPasswordLeft] = useState(false);
	/** The email that the server called taken. Once it is changed, the answer isn't about it. */
	const [takenEmail, setTakenEmail] = useState<string | null>(null);
	const [failure, setFailure] = useState<RequestErrorKey | null>(null);
	const [isSending, setIsSending] = useState(false);

	const canRegister = register !== undefined;
	const mode = isRegistering && canRegister ? "register" : "login";
	const minLength = { min: PASSWORD_MIN_LENGTH };

	function emailError(): string | undefined {
		if (!email.trim()) return isChecked ? t("errors.emailRequired") : undefined;
		if (!isEmail(email)) return isChecked || isEmailLeft ? t("errors.emailInvalid") : undefined;
		return email === takenEmail ? t("errors.emailTaken") : undefined;
	}

	function passwordError(): string | undefined {
		if (!password) return isChecked ? t("errors.passwordRequired") : undefined;
		// The length is a rule of a new password. A former one may have been made under another rule.
		if (mode === "login" || password.length >= PASSWORD_MIN_LENGTH) return undefined;
		return isChecked || isPasswordLeft ? t("errors.passwordTooShort", minLength) : undefined;
	}

	const isFilledIn =
		isEmail(email) && (mode === "login" ? password !== "" : password.length >= PASSWORD_MIN_LENGTH);

	async function handleSubmit(event: React.FormEvent): Promise<void> {
		event.preventDefault();
		setIsChecked(true);
		setFailure(null);
		if (!isFilledIn) {
			focusFirstError();
			return;
		}
		setIsSending(true);
		try {
			await (mode === "register" ? register?.(email, password) : login(email, password));
		} catch (cause) {
			setIsSending(false);
			if (!(cause instanceof ApiError)) throw cause;
			if (cause.code === AuthErrorCode.EmailTaken) {
				setTakenEmail(email);
				focusFirstError();
			} else {
				setFailure(requestErrorKey(cause));
			}
		}
	}

	function switchMode(): void {
		setIsRegistering((current) => !current);
		setIsChecked(false);
		setIsPasswordLeft(false);
		setTakenEmail(null);
		setFailure(null);
	}

	return (
		<main className="grid min-h-dvh grid-rows-[1fr_auto_1fr] justify-items-center gap-6 bg-ground p-4">
			<Card padding="lg" className="row-start-2 w-full max-w-sm">
				<form ref={formRef} noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
					<header>
						<h1 className="font-title text-page-title text-on-surface">{t(`${mode}.title`)}</h1>
						{subtitle && <p className="mt-1 text-body text-on-surface-variant">{subtitle}</p>}
					</header>

					{isExpired && (
						<Alert variant="info">
							<AlertDescription>{t("login.expired")}</AlertDescription>
						</Alert>
					)}

					<div className="flex flex-col gap-4">
						<Input
							type="email"
							label={t("fields.email")}
							autoComplete="email"
							required
							value={email}
							onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
								setEmail(event.target.value)
							}
							onBlur={() => setIsEmailLeft(true)}
							errorMessage={emailError()}
						/>
						<Input
							type="password"
							label={t("fields.password")}
							autoComplete={mode === "login" ? "current-password" : "new-password"}
							required
							maxLength={PASSWORD_MAX_LENGTH}
							value={password}
							onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
								setPassword(event.target.value)
							}
							onBlur={() => setIsPasswordLeft(true)}
							helperText={mode === "register" ? t("fields.passwordHint", minLength) : undefined}
							errorMessage={passwordError()}
						/>
					</div>

					{failure && (
						<Alert variant="error">
							<AlertDescription>{t(failure)}</AlertDescription>
						</Alert>
					)}

					<div className="flex flex-col gap-2">
						<Button type="submit" size="lg" loading={isSending} className="w-full">
							{t(`${mode}.submit`)}
						</Button>
						{canRegister && (
							<Button type="button" variant="text" onClick={switchMode}>
								{t(mode === "login" ? "login.toRegister" : "register.toLogin")}
							</Button>
						)}
						{extra}
					</div>
				</form>
			</Card>
			{footer && (
				<footer className="row-start-3 self-end text-caption text-on-surface-variant">
					{footer}
				</footer>
			)}
		</main>
	);
}
