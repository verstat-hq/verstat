// @vitest-environment happy-dom

import { cleanup, render as renderBare, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { ApiError } from "@verstat/api-client";
import { ErrorCode, TransportErrorCode } from "@verstat/contract";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { EnvironmentProvider, ToastProvider } from "@verstat/ui";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { SessionContext, type SessionContextValue } from "../client/session-context.js";
import type { SessionUser } from "../client/session-port.js";
import { AuthErrorCode } from "../shared/error-code.js";
import { AccountScreen, type AccountScreenProps } from "./AccountScreen.js";
import { LoginScreen, type LoginScreenProps } from "./LoginScreen.js";
import { AUTH_NAMESPACE, authLocales } from "./locales/index.js";
import { RequireSession } from "./RequireSession.js";
import { UserTile } from "./UserTile.js";

/**
 * The screens of sign-in and of the account: what a person sees, and what they can press. With the
 * real dictionaries: a key that is missing shows at once, and a test reads as a story.
 */
beforeAll(() => {
	setupI18n({
		supportedLngs: [AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: AUTH_NAMESPACE, resources: authLocales }],
		defaultNS: AUTH_NAMESPACE,
	});
});

afterEach(cleanup);

type Session = SessionContextValue<SessionUser>;

const user: SessionUser = {
	id: "user_1",
	email: "olena@example.com",
	name: "Olena",
	createdAt: "2026-09-01T10:00:00.000Z" as SessionUser["createdAt"],
};

function render(ui: React.ReactNode, session: Partial<Session> = {}) {
	const value: Session = {
		status: "guest",
		user: null,
		isExpired: false,
		retry: async () => {},
		login: async () => {},
		logout: async () => {},
		register: async () => {},
		updateProfile: async () => {},
		changePassword: async () => {},
		...session,
	};
	return renderBare(
		<EnvironmentProvider>
			<ToastProvider>
				<SessionContext.Provider value={value}>{ui}</SessionContext.Provider>
			</ToastProvider>
		</EnvironmentProvider>,
	);
}

const field = (label: RegExp) => screen.getByLabelText(label) as HTMLInputElement;
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));
const refuse = (code: string, status?: number) =>
	vi.fn(async () => {
		throw new ApiError(code, "whatever the server says", status);
	});

describe("LoginScreen", () => {
	const renderLogin = (session: Partial<Session> = {}, props: LoginScreenProps = {}) =>
		render(<LoginScreen {...props} />, session);

	it("an empty form: errors at the fields, the focus in the first one, no request", async () => {
		const login = vi.fn(async () => {});
		renderLogin({ login });
		expect(screen.queryByText("Enter your email")).toBeNull();

		await press("Sign in");

		expect(screen.getByText("Enter your email")).toBeTruthy();
		expect(screen.getByText("Enter your password")).toBeTruthy();
		await waitFor(() => expect(document.activeElement).toBe(field(/^Email/)));
		expect(login).not.toHaveBeenCalled();
	});

	it("a wrong email is marked when the person has left the field, and the mark goes with the correction", async () => {
		renderLogin();
		await userEvent.type(field(/^Email/), "olena");
		expect(screen.queryByText(/^Check the email/)).toBeNull();

		await userEvent.tab();
		expect(screen.getByText(/^Check the email/)).toBeTruthy();

		await userEvent.type(field(/^Email/), "@example.com");
		expect(screen.queryByText(/^Check the email/)).toBeNull();
	});

	it("signing in: a wrong pair is told above the button, and not at a field", async () => {
		const login = refuse(AuthErrorCode.InvalidCredentials, 401);
		renderLogin({ login });
		await userEvent.type(field(/^Email/), "olena@example.com");
		// A short password isn't an error here: the length is a rule of a new one.
		await userEvent.type(field(/^Password/), "short");
		await press("Sign in");

		expect(login).toHaveBeenCalledWith("olena@example.com", "short");
		expect((await screen.findByRole("alert")).textContent).toBe("Wrong email or password");
		expect(screen.queryByText("whatever the server says")).toBeNull();
	});

	it.each([
		[ErrorCode.RateLimited, 429, /^Too many attempts/],
		[TransportErrorCode.NetworkError, undefined, /^The server is not responding/],
	])("the refusal %s has words of its own", async (code, status, text) => {
		renderLogin({ login: refuse(code, status) });
		await userEvent.type(field(/^Email/), "olena@example.com");
		await userEvent.type(field(/^Password/), "secret-password");
		await press("Sign in");
		expect((await screen.findByRole("alert")).textContent).toMatch(text);
	});

	it("registering: a short password before a request, a taken email at its field", async () => {
		const register = refuse(AuthErrorCode.EmailTaken, 409);
		renderLogin({ register });
		await press("No account? Sign up");
		expect(screen.getByRole("heading", { name: "Sign up" })).toBeTruthy();

		await userEvent.type(field(/^Email/), "olena@example.com");
		await userEvent.type(field(/^Password/), "short");
		await press("Sign up");
		expect(screen.getByText("The password must be at least 8 characters long")).toBeTruthy();
		expect(register).not.toHaveBeenCalled();

		await userEvent.type(field(/^Password/), "-but-longer");
		await press("Sign up");
		expect(await screen.findByText(/^This email is already registered/)).toBeTruthy();
		await waitFor(() => expect(document.activeElement).toBe(field(/^Email/)));

		await userEvent.type(field(/^Email/), ".ua");
		expect(screen.queryByText(/^This email is already registered/)).toBeNull();
	});

	it("a server that registers nobody: there is no way to the registration", () => {
		renderLogin({ register: undefined });
		expect(screen.queryByText(/Sign up/)).toBeNull();
	});

	it("the session has ended: it is said why; the places of the application are filled", () => {
		renderLogin(
			{ isExpired: true },
			{ subtitle: "Notes", extra: <button type="button">Another way</button>, footer: "v1.2.3" },
		);
		expect(screen.getByText("Your session has ended. Sign in again.")).toBeTruthy();
		for (const text of ["Notes", "Another way", "v1.2.3"]) {
			expect(screen.getByText(text)).toBeTruthy();
		}
	});
});

describe("RequireSession", () => {
	const guarded = <RequireSession login={<p>the sign-in</p>}>the content</RequireSession>;

	it.each([
		["guest", "the sign-in"],
		["authenticated", "the content"],
		["loading", "Loading…"],
	] as const)("%s: '%s'", (status, text) => {
		render(guarded, { status });
		expect(screen.getByText(text)).toBeTruthy();
	});

	it("the server doesn't answer: it is said so, and the button hurries the question", async () => {
		const retry = vi.fn(async () => {});
		render(guarded, { status: "unavailable", retry });
		expect(screen.getByText("The server is not responding")).toBeTruthy();
		expect(screen.queryByText("the sign-in")).toBeNull();

		await press("Try now");
		expect(retry).toHaveBeenCalledOnce();
	});
});

describe("UserTile", () => {
	const link = <a href="/profile">_</a>;

	it("the name leads to the profile, and the signing out stands beside it", async () => {
		const logout = vi.fn(async () => {});
		render(<UserTile profileLink={link} />, { user, logout });

		const profile = screen.getByRole("link", { name: "User profile: Olena" });
		expect(profile.getAttribute("href")).toBe("/profile");
		expect(profile.textContent).toBe("Olena");
		await press("Sign out");
		expect(logout).toHaveBeenCalledOnce();
	});

	it("without a name it shows the email; without a link it is just a tile", () => {
		render(<UserTile />, { user: { ...user, name: null } });
		expect(screen.getByText("olena@example.com")).toBeTruthy();
		expect(screen.queryByRole("link")).toBeNull();
	});

	it("in the rail there is only the way to the profile", () => {
		render(<UserTile collapsed profileLink={link} />, { user });
		expect(screen.getByRole("link", { name: "User profile: Olena" }).textContent).toBe("");
		expect(screen.queryByRole("button", { name: "Sign out" })).toBeNull();
	});
});

describe("AccountScreen", () => {
	const renderAccount = (session: Partial<Session> = {}, props: AccountScreenProps = {}) =>
		render(<AccountScreen {...props} />, { status: "authenticated", user, ...session });

	async function fillPasswords(current: string, next: string): Promise<void> {
		await userEvent.type(field(/^Current password/), current);
		await userEvent.type(field(/^New password/), next);
		await press("Change password");
	}

	it("without a user there is no screen", () => {
		renderAccount({ user: null });
		expect(screen.queryByRole("heading")).toBeNull();
	});

	it("the email and the date are a text, and not disabled fields", () => {
		renderAccount();
		expect(screen.getByText("olena@example.com").tagName).toBe("DD");
		expect(screen.queryByLabelText(/^Email/)).toBeNull();
	});

	it("an empty name isn't saved, and a filled one is, trimmed and with a message", async () => {
		const updateProfile = vi.fn(async () => {});
		renderAccount({ updateProfile });

		await userEvent.clear(field(/^Name/));
		await press("Save");
		expect(screen.getByText("Enter your name")).toBeTruthy();
		await waitFor(() => expect(document.activeElement).toBe(field(/^Name/)));
		expect(updateProfile).not.toHaveBeenCalled();

		await userEvent.type(field(/^Name/), "  Olena Koval  ");
		await press("Save");
		expect(updateProfile).toHaveBeenCalledWith("Olena Koval");
		expect(await screen.findByText("Name saved")).toBeTruthy();
	});

	it("the change of the password: the fields are cleared, a message, and the other part's answer went with the request", async () => {
		const changePassword = vi.fn(async () => {});
		const onPasswordChanged = vi.fn();
		renderAccount(
			{ changePassword },
			{
				passwordQuestion: { field: <p>And the assistants?</p>, options: { keep: true } },
				onPasswordChanged,
			},
		);
		expect(screen.getByText("And the assistants?")).toBeTruthy();

		await fillPasswords("secret-password", "new-secret-123");

		expect(changePassword).toHaveBeenCalledWith("secret-password", "new-secret-123", {
			keep: true,
		});
		expect(await screen.findByText("Password changed, signed out everywhere else")).toBeTruthy();
		expect(field(/^Current password/).value).toBe("");
		expect(field(/^New password/).value).toBe("");
		expect(screen.queryByText("Enter your current password")).toBeNull();
		expect(onPasswordChanged).toHaveBeenCalledOnce();
	});

	it("a wrong current password is told at its field, and goes with the correction", async () => {
		renderAccount({ changePassword: refuse(AuthErrorCode.InvalidCredentials, 401) });
		await fillPasswords("wrong-password", "new-secret-123");

		expect(await screen.findByText("The current password is wrong")).toBeTruthy();
		await userEvent.type(field(/^Current password/), "!");
		expect(screen.queryByText("The current password is wrong")).toBeNull();
	});

	it("a new password that is too short is refused before a request", async () => {
		const changePassword = vi.fn(async () => {});
		renderAccount({ changePassword });
		await fillPasswords("secret-password", "short");
		expect(screen.getByText("The password must be at least 8 characters long")).toBeTruthy();
		expect(changePassword).not.toHaveBeenCalled();
	});

	it("any other refusal is above the button and in words, and not in the text of the server", async () => {
		renderAccount({ changePassword: refuse(ErrorCode.Internal, 500) });
		await fillPasswords("secret-password", "new-secret-123");
		expect((await screen.findByRole("alert")).textContent).not.toContain("whatever");
	});

	it("a server that changes nothing: the name is a text, no section of the password, the other section is there", () => {
		renderAccount(
			{ updateProfile: undefined, changePassword: undefined },
			{ children: <p>Assistants</p> },
		);
		expect(screen.getByText("Olena").tagName).toBe("DD");
		expect(screen.queryByRole("button")).toBeNull();
		expect(screen.getByText("Assistants")).toBeTruthy();
	});
});
