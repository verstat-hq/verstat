// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../../locales/index.js";
import type { NavWorkspaceItem } from "../DesktopSidebar/index.js";
import { SystemMenuSheet } from "./SystemMenuSheet.js";

// Two languages, so that a switch of the language would have something to switch.
beforeAll(() => {
	setupI18n({
		supportedLngs: [AppLanguage.Uk, AppLanguage.En],
		defaultLng: AppLanguage.Uk,
		fallbackLng: AppLanguage.Uk,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

afterEach(cleanup);

function Icon(): React.ReactElement {
	return <svg aria-hidden="true" />;
}

const workspaces: NavWorkspaceItem[] = [
	{ id: "service", label: "Service", modules: [{ id: "repairs", label: "Repairs", icon: Icon }] },
	{ id: "finance", label: "Finance", modules: [{ id: "invoices", label: "Invoices", icon: Icon }] },
];

function noop(): void {}

describe("SystemMenuSheet — the content of the application", () => {
	it("draws the content above the buttons of the workspaces", () => {
		render(
			<SystemMenuSheet open onClose={noop} workspaces={workspaces} activeWorkspaceId="service">
				<span>a tile</span>
			</SystemMenuSheet>,
		);
		const content = screen.getByText("a tile");
		const workspace = screen.getByRole("button", { name: "Service" });

		expect(
			content.compareDocumentPosition(workspace) & Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy();
	});

	it("gives a content that is a function the way to close the menu", () => {
		const onClose = vi.fn();
		render(
			<SystemMenuSheet open onClose={onClose} workspaces={workspaces} activeWorkspaceId="service">
				{({ close }) => (
					<button type="button" onClick={close}>
						Profile
					</button>
				)}
			</SystemMenuSheet>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Profile" }));

		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it("draws no switches of the theme and the language, and no search line, of its own", () => {
		render(
			<SystemMenuSheet open onClose={noop} workspaces={workspaces} activeWorkspaceId="service" />,
		);

		expect(screen.queryByRole("button", { name: /тему$/ })).toBeNull();
		expect(screen.queryByRole("button", { name: /^Змінити мову/ })).toBeNull();
		expect(screen.queryByRole("textbox")).toBeNull();
	});
});
