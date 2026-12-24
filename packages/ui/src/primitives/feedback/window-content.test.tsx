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
import { uiLocales } from "../../locales/index.js";
import { PickerWrapper } from "../pickers/PickerWrapper/index.js";
import { BottomSheet } from "./BottomSheet/index.js";
import { ConfirmProvider, type ConfirmSurface, useConfirm } from "./Confirm/index.js";
import { FormShell } from "./FormShell/index.js";
import { Modal } from "./Modal/index.js";
import { PreviewShell } from "./PreviewShell/index.js";
import { SideDrawer } from "./SideDrawer/index.js";

/**
 * What the windows of the kit give their content: the space between it and the line above the
 * buttons, and a title that keeps a long word inside.
 *
 * The test was written after two defects. The bottom padding was there only without buttons, so
 * with them a field stood right on the line; and a link in a title, "Delete “https://…”?", went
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

/** The part of the window that scrolls. */
function body(): HTMLElement {
	const found = screen.getByRole("dialog").querySelector<HTMLElement>(".overflow-y-auto");
	if (!found) throw new Error("the window has no body");
	return found;
}

/** The classes of an element that pad its bottom. */
function bottomPadding(element: Element | null | undefined): string[] {
	return [...(element?.classList ?? [])].filter((name) => /(?:^|:)(?:p|py|pb)-/.test(name));
}

interface WindowProps {
	title: string;
	/** With buttons, or with what stands in their place: a footer, the link to the passport. */
	buttons: boolean;
	children?: React.ReactNode;
}

const WINDOWS: [string, (props: WindowProps) => React.ReactElement][] = [
	[
		"Modal",
		({ title, buttons, children }) => (
			<Modal open onClose={noop} title={title} primaryAction={buttons ? save : undefined}>
				{children}
			</Modal>
		),
	],
	[
		"BottomSheet",
		({ title, buttons, children }) => (
			<BottomSheet open onClose={noop} title={title} primaryAction={buttons ? save : undefined}>
				{children}
			</BottomSheet>
		),
	],
	[
		"SideDrawer",
		({ title, buttons, children }) => (
			<SideDrawer open onClose={noop} title={title} footer={buttons ? "Open" : undefined}>
				{children}
			</SideDrawer>
		),
	],
];

describe.each(WINDOWS)("%s", (_name, Window) => {
	it("with buttons, pads the bottom of the content inside the scroll", () => {
		render(
			<Window title="Edit" buttons>
				<p>Content</p>
			</Window>,
		);

		expect(bottomPadding(body())).toEqual(["not-empty:pb-4"]);
	});

	it("without buttons, adds nothing to the padding that stands under the content", () => {
		render(
			<Window title="View" buttons={false}>
				<p>Content</p>
			</Window>,
		);

		expect(bottomPadding(body())).toEqual([]);
	});

	it("breaks a word of the title that is longer than the line", () => {
		render(
			<Window title={`Delete “${LINK}”?`} buttons>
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
	it("a question without a description leaves the body empty, so nothing pads it", () => {
		render(
			<ConfirmProvider surface={surface}>
				<Question />
			</ConfirmProvider>,
		);

		expect(body().childNodes).toHaveLength(0);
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

describe("the padding of the window isn't doubled by the kit's own content", () => {
	it.each<LayoutMode>(["desktop", "mobile"])(
		"PreviewShell in the layout of a %s pads its content only without the link to the passport",
		(layoutMode) => {
			const preview = (passportHref?: string) => (
				<PreviewShell
					open
					onClose={noop}
					title="Record"
					{...(passportHref ? { passportHref } : {})}
				>
					<p>Content</p>
				</PreviewShell>
			);

			render(preview("#passport"), layoutMode);
			expect(bottomPadding(body().lastElementChild)).toEqual([]);

			cleanup();
			render(preview(), layoutMode);
			expect(bottomPadding(body().lastElementChild)).toEqual(["pb-2"]);
		},
	);

	it("PickerWrapper in a sheet pads its content only without its buttons", () => {
		const picker = (onApply?: () => void) => (
			<PickerWrapper
				open
				onOpenChange={noop}
				trigger={<button type="button">Date</button>}
				{...(onApply ? { onApply } : {})}
			>
				<p>Panel</p>
			</PickerWrapper>
		);

		render(picker(noop), "mobile");
		expect(bottomPadding(body().lastElementChild)).toEqual([]);

		cleanup();
		render(picker(), "mobile");
		expect(bottomPadding(body().lastElementChild)).toEqual(["pb-2"]);
	});

	it("FormShell shows a failed submission as the last of the padded content", () => {
		render(
			<FormShell open onClose={noop} title="Edit" primaryAction={save} error={new Error("503")}>
				<p>Content</p>
			</FormShell>,
		);

		expect(body().lastElementChild?.getAttribute("role")).toBe("alert");
		expect(bottomPadding(body())).toEqual(["not-empty:pb-4"]);
	});
});
