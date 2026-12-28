// @vitest-environment happy-dom

import { cleanup, render as renderBare, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { ApiError } from "@verstat/api-client";
import { ErrorCode, TransportErrorCode } from "@verstat/contract";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import {
	EnvironmentContext,
	EnvironmentProvider,
	type LayoutMode,
	ThemeProvider,
	ToastProvider,
	uiLocales,
	useEnvironment,
} from "@verstat/ui";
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
		namespaces: [
			{ ns: AUTH_NAMESPACE, resources: authLocales },
			{ ns: "ui", resources: uiLocales },
		],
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

/** The environment of the tests with the layout of a phone, or of a wide screen. */
function InLayout({ mode, children }: { mode: LayoutMode; children: React.ReactNode }) {
	const environment = useEnvironment();
	return (
		<EnvironmentContext.Provider value={{ ...environment, layoutMode: mode }}>
			{children}
		</EnvironmentContext.Provider>
	);
}

function render(
	ui: React.ReactNode,
	session: Partial<Session> = {},
	layout: LayoutMode = "desktop",
) {
	const value: Session = {
		status: "guest",
		user: null,
		isExpired: false,
		expiredEmail: null,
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
			<InLayout mode={layout}>
				<ThemeProvider>
					<ToastProvider>
						<SessionContext.Provider value={value}>{ui}</SessionContext.Provider>
					</ToastProvider>
				</ThemeProvider>
			</InLayout>
		</EnvironmentProvider>,
	);
}

const field = (label: RegExp) => screen.getByLabelText(label) as HTMLInputElement;
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));
const selected = (input: HTMLInputElement) =>
	input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0);
const refuse = (code: string, status?: number) =>
	vi.fn(async () => {
		throw new ApiError(code, "whatever the server says", status);
	});

describe("LoginScreen", () => {
	const renderLogin = (
		session: Partial<Session> = {},
		props: LoginScreenProps = {},
		layout?: LayoutMode,
	) => render(<LoginScreen {...props} />, session, layout);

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

	it("signing in: a wrong pair is told above the button, and the next password is typed over this one", async () => {
		const login = refuse(AuthErrorCode.InvalidCredentials, 401);
		renderLogin({ login });
		await userEvent.type(field(/^Email/), "olena@example.com");
		// A short password isn't an error here: the length is a rule of a new one.
		await userEvent.type(field(/^Password/), "short");
		await press("Sign in");

		expect(login).toHaveBeenCalledWith("olena@example.com", "short");
		expect((await screen.findByRole("alert")).textContent).toBe("Wrong email or password");
		expect(screen.queryByText("whatever the server says")).toBeNull();
		expect(document.activeElement).toBe(field(/^Password/));
		expect(selected(field(/^Password/))).toBe("short");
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
		// The password isn't to blame, and stays as it was typed.
		expect(document.activeElement).not.toBe(field(/^Password/));
	});

	it("registering: a short password before a request, a taken email at its field", async () => {
		const register = refuse(AuthErrorCode.EmailTaken, 409);
		renderLogin({ register });
		await press("Sign up");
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

	it("the first empty field has the focus on a wide screen, and none has it on a phone", () => {
		renderLogin();
		expect(document.activeElement).toBe(field(/^Email/));
		cleanup();

		renderLogin({}, {}, "mobile");
		expect(document.activeElement).toBe(document.body);
		cleanup();

		renderLogin({}, { autoFocus: false });
		expect(document.activeElement).toBe(document.body);
	});

	it("the session has ended: it is said why, the email is filled in, and the password is awaited", () => {
		renderLogin({ isExpired: true, expiredEmail: "olena@example.com" });
		expect(screen.getByText("Your session has ended. Sign in again.")).toBeTruthy();
		expect(field(/^Email/).value).toBe("olena@example.com");
		expect(document.activeElement).toBe(field(/^Password/));
	});

	it("after the first try the answer stands alone, and not under the reason of the end", async () => {
		renderLogin({
			isExpired: true,
			expiredEmail: "olena@example.com",
			login: refuse(AuthErrorCode.InvalidCredentials, 401),
		});
		await userEvent.type(field(/^Password/), "wrong{Enter}");
		expect((await screen.findByRole("alert")).textContent).toBe("Wrong email or password");
		expect(screen.queryByText(/^Your session has ended/)).toBeNull();
	});

	it("the places of the application are filled, and a forgotten password isn't for whoever registers", async () => {
		renderLogin(
			{},
			{
				logo: <b>Acme</b>,
				actions: <a href="/help">Help</a>,
				subtitle: "Notes",
				forgotten: "Write to the administrator",
				extra: <button type="button">Another way</button>,
				footer: "v1.2.3",
			},
		);
		for (const text of [
			"Acme",
			"Help",
			"Notes",
			"Write to the administrator",
			"Another way",
			"v1.2.3",
		]) {
			expect(screen.getByText(text)).toBeTruthy();
		}

		await press("Sign up");
		expect(screen.queryByText("Write to the administrator")).toBeNull();
		await press("Sign in");
		expect(screen.getByText("Write to the administrator")).toBeTruthy();
	});

	it("what isn't given leaves no place: the form ends with its button", () => {
		renderLogin({ register: undefined });
		const form = document.querySelector("form");
		expect(form?.lastElementChild?.textContent).toBe("Sign in");
		expect(screen.queryByRole("contentinfo")).toBeNull();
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
	it.each([false, true])(
		"the name opens a menu with the account and the signing out; in the rail: %s",
		async (collapsed) => {
			const logout = vi.fn(async () => {});
			const onOpenAccount = vi.fn();
			render(<UserTile collapsed={collapsed} onOpenAccount={onOpenAccount} />, { user, logout });

			const name = () => screen.getByRole("button", { name: /Olena/ });
			await userEvent.click(name());
			await userEvent.click(await screen.findByRole("menuitem", { name: "Profile" }));
			expect(onOpenAccount).toHaveBeenCalledOnce();

			await userEvent.click(name());
			await userEvent.click(await screen.findByRole("menuitem", { name: "Sign out" }));
			expect(logout).toHaveBeenCalledOnce();
		},
	);

	it("without a name it shows the email; with no way to the account there is only the signing out", async () => {
		render(<UserTile />, { user: { ...user, name: null } });
		await press("olena@example.com");
		await screen.findByRole("menu");
		expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Sign out"]);
	});
});

describe("AccountScreen", () => {
	const renderAccount = (session: Partial<Session> = {}, props: AccountScreenProps = {}) =>
		render(<AccountScreen {...props} />, { status: "authenticated", user, ...session });

	/** The window of the password, opened and filled in. */
	async function fillPasswords(current: string, next: string): Promise<HTMLElement> {
		await press("Change");
		const form = await screen.findByRole("dialog", { name: "Change the password" });
		await userEvent.type(within(form).getByLabelText(/^Current password/), current);
		await userEvent.type(within(form).getByLabelText(/^New password/), next);
		return form;
	}

	async function changePasswords(current: string, next: string): Promise<void> {
		await fillPasswords(current, next);
		await press("Change password");
	}

	const isClosed = () => waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

	it("without a user there is no screen", () => {
		renderAccount({ user: null });
		expect(screen.queryByRole("heading")).toBeNull();
	});

	it("shows who it is, and no field until a window is opened", () => {
		renderAccount();
		expect(screen.getByRole("heading", { name: "Olena" })).toBeTruthy();
		expect(screen.getByText("olena@example.com")).toBeTruthy();
		expect(screen.getByText(/^Here since .*2026/)).toBeTruthy();
		expect(document.querySelector("input")).toBeNull();
	});

	it("without a name the email stands in its place, once", () => {
		renderAccount({ user: { ...user, name: null } });
		expect(screen.getAllByText("olena@example.com")).toHaveLength(1);
	});

	it("an empty name isn't saved, and a filled one is, trimmed, by Enter and with a message", async () => {
		const updateProfile = vi.fn(async () => {});
		renderAccount({ updateProfile });

		await press("Edit");
		await screen.findByRole("dialog", { name: "Personal data" });
		expect(field(/^Name/).value).toBe("Olena");
		await userEvent.clear(field(/^Name/));
		await press("Save");
		expect(screen.getByText("Enter your name")).toBeTruthy();
		await waitFor(() => expect(document.activeElement).toBe(field(/^Name/)));
		expect(updateProfile).not.toHaveBeenCalled();

		await userEvent.type(field(/^Name/), "  Olena Koval  {Enter}");
		await waitFor(() => expect(updateProfile).toHaveBeenCalledWith("Olena Koval"));
		expect(await screen.findByText("Name saved")).toBeTruthy();
		await isClosed();
	});

	it("a name that couldn't be saved stays in the window, with the reason", async () => {
		renderAccount({ updateProfile: refuse(ErrorCode.RateLimited, 429) });
		await press("Edit");
		await userEvent.type(field(/^Name/), " Koval");
		await press("Save");
		expect((await screen.findByRole("alert")).textContent).toMatch(/^Too many attempts/);
		expect(field(/^Name/).value).toBe("Olena Koval");
	});

	it("the change of the password: the window goes, a message comes, and the other part's answer went with the request", async () => {
		const changePassword = vi.fn(async () => {});
		const onPasswordChanged = vi.fn();
		renderAccount(
			{ changePassword },
			{
				passwordQuestion: { field: <p>And the assistants?</p>, options: { keep: true } },
				onPasswordChanged,
			},
		);
		expect(screen.queryByText("And the assistants?")).toBeNull();

		const form = await fillPasswords("secret-password", "new-secret-123");
		expect(within(form).getByText("And the assistants?")).toBeTruthy();
		await userEvent.keyboard("{Enter}");

		await waitFor(() => expect(changePassword).toHaveBeenCalledOnce());
		expect(changePassword).toHaveBeenCalledWith("secret-password", "new-secret-123", {
			keep: true,
		});
		expect(await screen.findByText("Password changed, signed out everywhere else")).toBeTruthy();
		expect(onPasswordChanged).toHaveBeenCalledOnce();
		await isClosed();
	});

	it("Enter while the password is being sent doesn't send it twice", async () => {
		const changePassword = vi.fn(() => new Promise<void>(() => {}));
		renderAccount({ changePassword });
		await fillPasswords("secret-password", "new-secret-123");
		await userEvent.keyboard("{Enter}{Enter}");
		expect(changePassword).toHaveBeenCalledOnce();
	});

	it("a manager of passwords is told whose password it is", async () => {
		renderAccount();
		const form = await fillPasswords("secret-password", "new-secret-123");
		const name = form.querySelector<HTMLInputElement>('input[autocomplete="username"]');
		expect(name?.value).toBe("olena@example.com");
		expect(name?.hidden).toBe(true);
	});

	it("a wrong current password is told at its field and selected, and goes with the correction", async () => {
		renderAccount({ changePassword: refuse(AuthErrorCode.InvalidCredentials, 401) });
		await changePasswords("wrong-password", "new-secret-123");

		expect(await screen.findByText("The current password is wrong")).toBeTruthy();
		expect(document.activeElement).toBe(field(/^Current password/));
		expect(selected(field(/^Current password/))).toBe("wrong-password");
		await userEvent.type(field(/^Current password/), "!");
		expect(screen.queryByText("The current password is wrong")).toBeNull();
	});

	it("a new password that is too short is refused before a request", async () => {
		const changePassword = vi.fn(async () => {});
		renderAccount({ changePassword });
		await changePasswords("secret-password", "short");
		expect(screen.getByText("The password must be at least 8 characters long")).toBeTruthy();
		expect(changePassword).not.toHaveBeenCalled();
	});

	it("any other refusal is above the button and in words, and not in the text of the server", async () => {
		renderAccount({ changePassword: refuse(ErrorCode.Internal, 500) });
		await changePasswords("secret-password", "new-secret-123");
		expect((await screen.findByRole("alert")).textContent).not.toContain("whatever");
	});

	it("the reason of a refusal comes into sight: the keyboard of a phone covers the end of a window", async () => {
		const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
		renderAccount({ changePassword: refuse(ErrorCode.Internal, 500) });
		await changePasswords("secret-password", "new-secret-123");
		const alert = await screen.findByRole("alert");
		expect(scroll.mock.contexts).toContain(alert);
		scroll.mockRestore();
	});

	it("the signing out is here too", async () => {
		const logout = vi.fn(async () => {});
		renderAccount({ logout });
		await press("Sign out");
		expect(logout).toHaveBeenCalledOnce();
	});

	it("a server that changes nothing: the signing out alone, and the other section is there", () => {
		renderAccount(
			{ updateProfile: undefined, changePassword: undefined },
			{ children: <p>Assistants</p> },
		);
		expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Sign out"]);
		expect(screen.queryByText("Password")).toBeNull();
		expect(screen.getByText("Assistants")).toBeTruthy();
	});
});
