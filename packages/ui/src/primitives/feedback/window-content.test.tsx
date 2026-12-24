// @vitest-environment happy-dom
import { cleanup, render as draw, type RenderResult, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
	detectEnvironmentState,
	EnvironmentContext,
	type LayoutMode,
} from "../../environment/index.js";
import { SystemMenuSheet } from "../../layout/SystemMenuSheet/index.js";
import { uiLocales } from "../../locales/index.js";
import { PickerWrapper } from "../pickers/PickerWrapper/index.js";
import { BottomSheet } from "./BottomSheet/index.js";
import { ConfirmProvider, type ConfirmSurface, useConfirm } from "./Confirm/index.js";
import { FormShell } from "./FormShell/index.js";
import { Modal } from "./Modal/index.js";
import { PreviewShell } from "./PreviewShell/index.js";
import { SideDrawer } from "./SideDrawer/index.js";

/**
 * The parts of the windows of the kit: the content, which pads itself below as much as at its
 * sides, with actions and without, and the title, which keeps a long word inside.
 *
 * The test was written after two defects. The padding below was there only without actions, so
 * with them a field stood right on their line; and a link in a title, "Delete “https://…”?", went
 * past the edge of the screen. happy-dom has no layout, so the test holds the classes; the sizes
 * were measured in a browser.
 */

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

function noop(): void {}

const save = { label: "Save", onClick: noop };
const LINK = "https://example.com/an/address/without/a/single/space";

function render(ui: React.ReactElement, layoutMode: LayoutMode = "desktop"): RenderResult {
	return draw(
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode }}>
			<ConfirmProvider>{ui}</ConfirmProvider>
		</EnvironmentContext.Provider>,
	);
}

/** The content of the open window: its part that scrolls. */
function content(): HTMLElement {
	const found = screen.getByRole("dialog").querySelector<HTMLElement>(".overflow-y-auto");
	if (!found) throw new Error("the window has no content");
	return found;
}

/** The classes of an element that pad its sides, or its bottom. */
function padding(element: Element, side: "px" | "pb"): string[] {
	return [...element.classList].filter((name) => new RegExp(`(?:^|:)(?:p|py|${side})-`).test(name));
}

interface WindowProps {
	title: string;
	/** With actions, or with what stands in their place: the footer of the drawer. */
	actions: boolean;
	children?: React.ReactNode;
}

interface WindowCase {
	Window: (props: WindowProps) => React.ReactElement;
	sides: string;
	below: string;
	/** Below, without actions: a sheet stands on the edge of the screen, with its safe area. */
	belowWithoutActions: string;
}

const WINDOWS: [string, WindowCase][] = [
	[
		"Modal",
		{
			Window: ({ title, actions, children }) => (
				<Modal open onClose={noop} title={title} primaryAction={actions ? save : undefined}>
					{children}
				</Modal>
			),
			sides: "px-6",
			below: "not-empty:pb-6",
			belowWithoutActions: "not-empty:pb-6",
		},
	],
	[
		"SideDrawer",
		{
			Window: ({ title, actions, children }) => (
				<SideDrawer open onClose={noop} title={title} footer={actions ? "Open" : undefined}>
					{children}
				</SideDrawer>
			),
			sides: "px-6",
			below: "not-empty:pb-6",
			belowWithoutActions: "not-empty:pb-6",
		},
	],
	[
		"BottomSheet",
		{
			Window: ({ title, actions, children }) => (
				<BottomSheet open onClose={noop} title={title} primaryAction={actions ? save : undefined}>
					{children}
				</BottomSheet>
			),
			sides: "px-4",
			below: "not-empty:pb-4",
			belowWithoutActions: "pb-[max(1rem,env(safe-area-inset-bottom))]",
		},
	],
];

describe.each(WINDOWS)("%s", (_name, { Window, sides, below, belowWithoutActions }) => {
	it("with actions, pads the content below as much as at its sides, inside the scroll", () => {
		render(
			<Window title="Edit" actions>
				<p>Content</p>
			</Window>,
		);

		expect(padding(content(), "px")).toEqual([sides]);
		expect(padding(content(), "pb")).toEqual([below]);
	});

	it("without actions, pads the content the same, and nothing stands under it", () => {
		render(
			<Window title="View" actions={false}>
				<p>Content</p>
			</Window>,
		);

		expect(padding(content(), "pb")).toEqual([belowWithoutActions]);
		expect(content().nextElementSibling).toBeNull();
	});

	it("breaks a word of the title that is longer than the line", () => {
		render(
			<Window title={`Delete “${LINK}”?`} actions>
				<p>Content</p>
			</Window>,
		);

		expect(screen.getByRole("heading").classList.contains("wrap-anywhere")).toBe(true);
	});
});

/** Asks a question as soon as it is drawn. */
function Question({ description }: { description?: string }): null {
	const confirm = useConfirm();
	useEffect(() => {
		void confirm({ title: "Delete the record?", ...(description ? { description } : {}) });
	}, [confirm, description]);
	return null;
}

describe.each<ConfirmSurface>(["modal", "sheet"])("ConfirmProvider on a %s", (surface) => {
	it("a question without a description has no content, so nothing pads it", () => {
		render(
			<ConfirmProvider surface={surface}>
				<Question />
			</ConfirmProvider>,
		);

		expect(content().childNodes).toHaveLength(0);
	});

	it("breaks a word of the description that is longer than the line", () => {
		render(
			<ConfirmProvider surface={surface}>
				<Question description={LINK} />
			</ConfirmProvider>,
		);

		expect(screen.getByText(LINK).classList.contains("wrap-anywhere")).toBe(true);
	});
});

describe("the kit's own content adds nothing to the padding of the window", () => {
	/** Every element from the content of the window down to an element of it. */
	function pathTo(element: HTMLElement): Element[] {
		const path: Element[] = [];
		for (
			let at: Element | null = element.parentElement;
			at && at !== content();
			at = at.parentElement
		) {
			path.push(at);
		}
		return path;
	}

	it.each<[LayoutMode, string | undefined]>([
		["desktop", "#passport"],
		["desktop", undefined],
		["mobile", "#passport"],
		["mobile", undefined],
	])("PreviewShell in the layout of a %s, with the link to the passport %s", (layoutMode, href) => {
		render(
			<PreviewShell open onClose={noop} title="Record" {...(href ? { passportHref: href } : {})}>
				<p>Content</p>
			</PreviewShell>,
			layoutMode,
		);

		expect(pathTo(screen.getByText("Content")).flatMap((at) => padding(at, "pb"))).toEqual([]);
	});

	it.each<[string, (() => void) | undefined]>([
		["with", noop],
		["without", undefined],
	])("PickerWrapper in a sheet, %s its buttons", (_name, onApply) => {
		render(
			<PickerWrapper
				open
				onOpenChange={noop}
				trigger={<button type="button">Date</button>}
				{...(onApply ? { onApply } : {})}
			>
				<p>Panel</p>
			</PickerWrapper>,
			"mobile",
		);

		expect(pathTo(screen.getByText("Panel")).flatMap((at) => padding(at, "pb"))).toEqual([]);
	});

	it("SystemMenuSheet, with the content of the application", () => {
		render(
			<SystemMenuSheet
				open
				onClose={noop}
				workspaces={[]}
				activeWorkspaceId=""
				onSelectWorkspace={noop}
			>
				<p>Profile</p>
			</SystemMenuSheet>,
			"mobile",
		);

		expect(pathTo(screen.getByText("Profile")).flatMap((at) => padding(at, "pb"))).toEqual([]);
	});

	it("FormShell shows a failed submission as the last of the content", () => {
		render(
			<FormShell open onClose={noop} title="Edit" primaryAction={save} error={new Error("503")}>
				<p>Content</p>
			</FormShell>,
		);

		expect(content().lastElementChild?.getAttribute("role")).toBe("alert");
	});
});
