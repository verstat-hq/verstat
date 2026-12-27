// @vitest-environment happy-dom
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { configureApiClient, FetchApiClient } from "@verstat/api-client";
import { AuthErrorCode } from "@verstat/auth";
import { authLocales } from "@verstat/auth/screens";
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import PORT_DOCUMENT from "../../../../packages/auth/docs/session-port.md?raw";
import { consoleErrors, expectClean, openPage, WAIT } from "../../testing/site-pages";
import { DEMO_EMAIL, DEMO_PASSWORD } from "./demo/memory-session";
import { type AppType, createApp } from "./samples/app";
import { foreignSession } from "./samples/foreign-session";
import FOREIGN_SOURCE from "./samples/foreign-session.ts?raw";
import { token } from "./samples/token";
import { server } from "./screens/ScreensDemo";

/** What the pages of sign-in promise at work: the live screens, and the samples a reader copies. */

vi.setConfig({ testTimeout: 30_000 });

const press = (name: string) =>
	act(async () => fireEvent.click(screen.getByRole("button", { name })));

afterEach(() => {
	cleanup();
	consoleErrors.mockClear();
	vi.unstubAllGlobals();
});

describe("the screens at work", () => {
	beforeEach(() => {
		server.delay = 0;
	});

	const fill = (label: RegExp, value: string) =>
		fireEvent.change(screen.getByLabelText(label), { target: { value } });

	async function signIn(): Promise<void> {
		await openPage("/auth/screens", "en");
		await waitFor(() => screen.getByRole("heading", { name: "Sign in" }), WAIT);
		fill(/^Email/, DEMO_EMAIL);
		fill(/^Password/, DEMO_PASSWORD);
		await press("Sign in");
		await waitFor(() => screen.getByRole("heading", { name: "User profile" }), WAIT);
	}

	it("lets in by the password that the page tells, and refuses another one", async () => {
		await openPage("/auth/screens", "en");
		await waitFor(() => screen.getByRole("heading", { name: "Sign in" }), WAIT);
		fill(/^Email/, DEMO_EMAIL);
		fill(/^Password/, "another");
		await press("Sign in");
		await waitFor(() => screen.getByText("Wrong email or password"), WAIT);

		fill(/^Password/, DEMO_PASSWORD);
		await press("Sign in");
		await waitFor(() => screen.getByRole("heading", { name: "User profile" }), WAIT);
		await press("Sign out");
		await waitFor(() => screen.getByRole("heading", { name: "Sign in" }), WAIT);
		expectClean();
	});

	it("says why the screen of sign-in is back when the session has ended", async () => {
		await signIn();
		await press("End the session");
		await waitFor(() => screen.getByText("Your session has ended. Sign in again."), WAIT);
		expectClean();
	});

	it("says that the server is silent, and comes back with it", async () => {
		await signIn();
		const reachable = screen.getByLabelText("The server answers");
		await act(async () => fireEvent.click(reachable));
		await press("Start anew");
		await waitFor(() => screen.getByText("The server is not responding"), WAIT);

		await act(async () => fireEvent.click(reachable));
		await press("Try now");
		await waitFor(() => screen.getByRole("heading", { name: "User profile" }), WAIT);
		await press("Sign out");
		expectClean();
	});

	it("speaks the language of the site", async () => {
		await openPage("/auth/screens", "uk");
		const main = within(document.querySelector("main main") as HTMLElement);
		await waitFor(() => main.getByRole("heading", { name: authLocales.uk.login.title }), WAIT);
		expectClean();
	});
});

describe("the application of the sample", () => {
	const app = createApp(undefined as never);

	it("answers at the open address, and closes the rest", async () => {
		expect((await app.request("/api/health")).status).toBe(200);
		for (const path of ["/api/notes", "/api/auth/me"]) {
			expect((await app.request(path)).status, path).toBe(401);
		}
		expectTypeOf<AppType>().not.toBeAny();
	});
});

describe("the sample of a port to a foreign server", () => {
	const user = { id: "1", email: DEMO_EMAIL, position: "manager" };

	function answer(...responses: Response[]) {
		configureApiClient({ client: new FetchApiClient({ baseUrl: "https://api.example.com" }) });
		const fetchMock = vi.fn(async (_url: string) => responses.shift());
		vi.stubGlobal("fetch", fetchMock);
		return fetchMock;
	}
	const ok = (data: unknown) => new Response(JSON.stringify({ data, meta: {} }));
	const refused = (status: number) => new Response("{}", { status });

	afterEach(() => token.clear());

	it("is the same text in the document of the package", () => {
		const inDocument = FOREIGN_SOURCE.trimEnd().replace('"./token"', '"./token.js"');
		expect(PORT_DOCUMENT).toContain(inDocument);
	});

	it("signs in, tells who it is, and signs out", async () => {
		answer(ok({ access: "secret" }), ok(user), ok(user));
		expect(await foreignSession.login(DEMO_EMAIL, DEMO_PASSWORD)).toEqual(user);
		expect(await foreignSession.me()).toEqual(user);
		await foreignSession.logout();
		expect(await foreignSession.me()).toBeNull();
	});

	it("translates a wrong password, and tells 'nobody' from a server that is down", async () => {
		answer(refused(401));
		await expect(foreignSession.login(DEMO_EMAIL, "wrong")).rejects.toMatchObject({
			code: AuthErrorCode.InvalidCredentials,
		});

		token.write("old");
		answer(refused(401), refused(500));
		expect(await foreignSession.me()).toBeNull();
		await expect(foreignSession.me()).rejects.toMatchObject({ status: 500 });
	});
});
