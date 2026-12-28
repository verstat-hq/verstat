// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../../../locales/index.js";
import { BottomSheet } from "./BottomSheet.js";

beforeEach(() => {
	setupI18n({
		supportedLngs: [AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

afterEach(cleanup);

const nextFrame = () =>
	act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));

describe("a sheet that was asked to close and stays open", () => {
	it("goes back to its place: the finger left it half out of the screen", async () => {
		const onClose = vi.fn();
		render(
			<BottomSheet open onClose={onClose} title="Repair">
				fields
			</BottomSheet>,
		);
		const sheet = screen.getByRole("dialog");
		// Where the finger has let it go. The gesture itself needs a browser with a layout.
		sheet.style.transform = "translate3d(0, 300px, 0)";
		fireEvent.keyDown(sheet, { key: "Escape" });
		await nextFrame();

		expect(onClose).toHaveBeenCalledOnce();
		expect(sheet.style.transform).toBe("translate3d(0, 0, 0)");
	});

	it("isn't touched when it does close: the way out goes on from where the finger is", async () => {
		const sheetOf = (open: boolean) => (
			<BottomSheet open={open} onClose={() => rerender(sheetOf(false))} title="Repair">
				fields
			</BottomSheet>
		);
		const { rerender } = render(sheetOf(true));
		const sheet = screen.getByRole("dialog");
		sheet.style.transform = "translate3d(0, 300px, 0)";
		fireEvent.keyDown(sheet, { key: "Escape" });
		await nextFrame();
		expect(sheet.style.transform).not.toBe("translate3d(0, 0, 0)");
	});
});
