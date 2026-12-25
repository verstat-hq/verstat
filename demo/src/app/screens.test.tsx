// @vitest-environment happy-dom
import { AppLanguage } from "@verstat/i18n";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../i18n/config";
import { App } from "./App";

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
];

let root: Root;
let errors: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
	vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
	errors = vi.spyOn(console, "error").mockImplementation(() => {});
	document.body.innerHTML = '<div id="root"></div>';
	root = createRoot(document.getElementById("root") as HTMLElement);
});

afterEach(() => {
	act(() => root.unmount());
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

// Whether a screen looks right is seen in a browser; that it opens, by every address, is held here.
describe.each([AppLanguage.Ru, AppLanguage.Uk, AppLanguage.En])("the screens in %s", (language) => {
	it.each(ADDRESSES)("#/%s opens with no error", async (address) => {
		await i18n.changeLanguage(language);
		window.location.hash = `/${address}`;
		await act(async () => root.render(<App />));

		expect(errors.mock.calls).toEqual([]);
		expect(document.querySelector("h1")?.textContent).toBeTruthy();
	});
});
