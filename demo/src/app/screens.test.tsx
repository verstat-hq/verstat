// @vitest-environment happy-dom
import { AppLanguage } from "@verstat/i18n";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../i18n/config";
import { App } from "./App";
import type { FrameState, SetMessage } from "./bridge";
import { DATA_MODES } from "./data/records";

// The charts draw on a canvas, which happy-dom doesn't have.
vi.mock("uplot", () => ({
	default: class {
		static tzDate = (date: Date) => date;
		over = document.createElement("div");
		setData(): void {}
		setSize(): void {}
		redraw(): void {}
		destroy(): void {}
	},
}));

const ADDRESSES = [
	"orders",
	"orders?open=1021",
	"orders?form=1",
	"orders?filters=1",
	"calendar",
	"calendar?move=1021",
	"clients",
	"clients?client=c4",
	"stock/parts",
	"stock/parts?part=p5",
	"stock/purchase",
	"reports/money",
	"reports/test",
	"settings/look",
	"settings/workshop",
	"settings/access",
	"settings/service",
	"settings/service?update=1",
	"entry",
];

let root: Root;
let errors: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
	vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
	vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
	errors = vi.spyOn(console, "error").mockImplementation(() => {});
	document.body.innerHTML = '<div id="root"></div>';
	root = createRoot(document.getElementById("root") as HTMLElement);
});

afterEach(() => {
	act(() => root.unmount());
	vi.restoreAllMocks();
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

const skeletons = () => document.querySelectorAll("[data-skeleton]").length;

/** Opens an address, and waits until the server that isn't there has answered. */
async function open(address: string, language = AppLanguage.En): Promise<void> {
	await i18n.changeLanguage(language);
	window.location.hash = `/${address}`;
	await act(async () => root.render(<App />));
	await act(() => vi.advanceTimersByTimeAsync(1000));
}

// Whether a screen looks right is seen in a browser; that it opens, by every address, is held here.
describe.each([AppLanguage.Ru, AppLanguage.Uk, AppLanguage.En])("the screens in %s", (language) => {
	it.each(ADDRESSES)("#/%s opens with no error, and its records come", async (address) => {
		await open(address, language);

		expect(errors.mock.calls).toEqual([]);
		expect(document.querySelector("h1")?.textContent).toBeTruthy();
		// The settings show a skeleton as a sample.
		expect(skeletons()).toBe(address === "settings/look" ? 1 : 0);
	});
});

/** The screens that read records of their own: they have something to show in every state. */
const WITH_RECORDS = ["orders", "calendar", "clients", "stock/parts", "reports/money"];

describe.each(DATA_MODES.filter((mode) => mode !== "live"))("the screens held at %s", (mode) => {
	it.each(ADDRESSES)("#/%s shows that state with no error", async (address) => {
		await open(address);
		const state: FrameState = {
			theme: "light",
			language: AppLanguage.En,
			brand: null,
			hash: `#/${address}`,
			data: mode,
		};
		const message: SetMessage = { source: "verstat-demo-frame", state };
		await act(async () => {
			window.dispatchEvent(new MessageEvent("message", { data: message, source: window }));
		});

		expect(errors.mock.calls).toEqual([]);
		if (!WITH_RECORDS.includes(address)) return;
		expect(skeletons() > 0).toBe(mode === "loading");
		expect(document.querySelector("[data-loading-bar]") !== null).toBe(mode === "again");
		const buttons = [...document.querySelectorAll('[role="alert"] button')];
		const canRetry = buttons.some((button) => button.textContent === i18n.t("common:retry"));
		expect(canRetry).toBe(mode === "failed");
	});
});
