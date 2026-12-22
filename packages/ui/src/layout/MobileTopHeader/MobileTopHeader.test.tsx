// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { uiLocales } from "../../locales/index.js";
import { MobileTopHeader } from "./MobileTopHeader.js";

beforeAll(() => {
	setupI18n({
		supportedLngs: [AppLanguage.Uk, AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

afterEach(cleanup);

function noop(): void {}

describe("MobileTopHeader — the right part, a slot of the application", () => {
	it("draws the slot at the right of the header, after the label of the section", () => {
		render(<MobileTopHeader title="Tasks" onOpenSystemMenu={noop} trailing={<span>0.1.2</span>} />);
		const slot = screen.getByText("0.1.2");

		expect(slot.closest("header")).not.toBeNull();
		expect(
			screen.getByText("Tasks").compareDocumentPosition(slot) & Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy();
	});

	it("with the slot, draws no spacer", () => {
		const { container } = render(
			<MobileTopHeader title="Tasks" onOpenSystemMenu={noop} trailing={<span>0.1.2</span>} />,
		);

		expect(container.querySelector("header > span[aria-hidden]")).toBeNull();
	});

	it("without the slot, keeps the spacer that holds the label in the middle", () => {
		const { container } = render(<MobileTopHeader title="Tasks" onOpenSystemMenu={noop} />);

		expect(container.querySelector("header > span[aria-hidden]")).not.toBeNull();
	});
});
