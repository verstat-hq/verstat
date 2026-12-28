import { ApiError } from "@verstat/api-client";
import { useTranslation } from "@verstat/i18n";
import {
	Alert,
	AlertDescription,
	Button,
	Input,
	StandaloneShell,
	type StandaloneShellProps,
	useFocusFirstError,
	useLayoutMode,
} from "@verstat/ui";
import { useEffect, useRef, useState } from "react";
import { useSession } from "../client/use-session.js";
import { AuthErrorCode } from "../shared/error-code.js";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "../shared/limits.js";
import { authCredentialsSchema } from "../shared/schemas.js";
import { AUTH_NAMESPACE } from "./locales/index.js";
import { RequestFailure } from "./RequestFailure.js";
import { type RequestErrorKey, requestErrorKey } from "./request-error-key.js";

/** `logo`, `actions` and `footer` are those of `StandaloneShell` of the kit, on which the screen stands. */
export interface LoginScreenProps
	extends Pick<StandaloneShellProps, "logo" | "actions" | "footer"> {
	/** The line under the title: what this application is. */
	subtitle?: string;
	/**
	 * What to do about a forgotten password, in the words of the product: whom to write to. The package
	 * doesn't restore a password, so without it nothing is said.
	 */
	forgotten?: React.ReactNode;
	/** Under the form: another way to sign in, or a quick one for a developer. */
	extra?: React.ReactNode;
	/**
	 * The first empty field takes the focus on a wide screen; on a phone it never does, or the keyboard
	 * would cover the page at once. `false` is for a screen that stands inside a page of something else.
	 */
	autoFocus?: boolean;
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
export function LoginScreen({
	subtitle,
	forgotten,
	extra,
	autoFocus = true,
	...shell
}: LoginScreenProps): React.ReactElement {
	const { t } = useTranslation(AUTH_NAMESPACE);
	const { login, register, isExpired, expiredEmail } = useSession();
	const { formRef, focusFirstError } = useFocusFirstError();
	const isPhone = useLayoutMode() === "mobile";
	const emailRef = useRef<HTMLInputElement>(null);
	const passwordRef = useRef<HTMLInputElement>(null);

	const [isRegistering, setIsRegistering] = useState(false);
	const [email, setEmail] = useState(expiredEmail ?? "");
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

	// Once, when the screen comes: a tablet that is turned doesn't call the focus back.
	const isFocusedAtStart = useRef(autoFocus && !isPhone);
	useEffect(() => {
		if (!isFocusedAtStart.current) return;
		isFocusedAtStart.current = false;
		const first = emailRef.current?.value ? passwordRef : emailRef;
		first.current?.focus();
	}, []);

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
				return;
			}
			setFailure(requestErrorKey(cause));
			if (cause.code === AuthErrorCode.InvalidCredentials) {
				// The mistake is most likely here: the next password is typed over this one.
				passwordRef.current?.focus();
				passwordRef.current?.select();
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
		<StandaloneShell {...shell}>
			<form ref={formRef} noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
				<header>
					<h1 className="font-title text-page-title text-on-surface">{t(`${mode}.title`)}</h1>
					{subtitle && <p className="mt-1 text-body text-on-surface-variant">{subtitle}</p>}
				</header>

				{/* Until the first try: after it the answer matters, and on a phone there is no room for both
				    above the keyboard. */}
				{isExpired && !isChecked && mode === "login" && (
					<Alert variant="info">
						<AlertDescription>{t("login.expired")}</AlertDescription>
					</Alert>
				)}

				{/* Both fields are needed, so neither has an asterisk: a screen reader hears it by itself. */}
				<div className="flex flex-col gap-4">
					<Input
						ref={emailRef}
						type="email"
						name="email"
						label={t("fields.email")}
						// Not "email": a manager of passwords keeps the pair by the name of the user.
						autoComplete="username"
						aria-required
						value={email}
						onChange={(event: React.ChangeEvent<HTMLInputElement>) => setEmail(event.target.value)}
						onBlur={() => setIsEmailLeft(true)}
						errorMessage={emailError()}
					/>
					<Input
						ref={passwordRef}
						type="password"
						name="password"
						label={t("fields.password")}
						autoComplete={mode === "login" ? "current-password" : "new-password"}
						aria-required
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

				<RequestFailure reason={failure} />

				<Button type="submit" size="lg" loading={isSending} className="w-full">
					{t(`${mode}.submit`)}
				</Button>

				{(canRegister || (forgotten && mode === "login")) && (
					<div className="flex flex-col items-center gap-1 text-center text-on-surface-variant">
						{canRegister && (
							<p className="flex flex-wrap items-center justify-center text-body">
								{t(mode === "login" ? "login.noAccount" : "register.haveAccount")}
								<Button type="button" variant="text" size="sm" onClick={switchMode}>
									{t(mode === "login" ? "login.toRegister" : "register.toLogin")}
								</Button>
							</p>
						)}
						{forgotten && mode === "login" && <div className="text-caption">{forgotten}</div>}
					</div>
				)}
				{extra}
			</form>
		</StandaloneShell>
	);
}
