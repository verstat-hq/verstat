// @vitest-environment happy-dom
import { cleanup, fireEvent, type RenderResult, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import type { Window as HappyWindow } from "happy-dom";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
	detectEnvironmentState,
	EnvironmentContext,
	type LayoutMode,
} from "../environment/index.js";
import { uiLocales } from "../locales/index.js";
import { DateFormatterProvider } from "../utils/use-date-formatter.js";
import { PhoneInput } from "./controls/PhoneInput/index.js";
import { ConfirmProvider, useConfirm } from "./feedback/Confirm/index.js";
import { DialogShell } from "./feedback/DialogShell/index.js";
import { PreviewShell } from "./feedback/PreviewShell/index.js";
import { DateTimeRangePicker } from "./pickers/DateTimeRangePicker/index.js";
import { PickerWrapper } from "./pickers/PickerWrapper/index.js";
import { ColorPicker } from "./selectors/ColorPicker/index.js";
import { Select } from "./selectors/Select/index.js";

/**
 * One rule of a phone for the whole kit: the components that take another form on a phone go by
 * the layout mode of the environment, as `AppShell` does, not by the width of the window.
 *
 * The test was written when the rule was made one. These components measured the window
 * themselves, 768 px or less being a phone, while the shell went by the layout mode, in which a
 * tablet in portrait is a phone and a window of a desktop is one below 768 px: a tablet in
 * portrait got the navigation of a phone and the popovers of a desktop.
 */

beforeEach(() => {
	setupI18n({
		supportedLngs: [AppLanguage.Uk, AppLanguage.En],
		defaultLng: AppLanguage.Uk,
		fallbackLng: AppLanguage.Uk,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

afterEach(() => {
	cleanup();
	setWindowWidth(1024);
});

/** The width of the window of happy-dom, which its media queries read too. */
function setWindowWidth(width: number): void {
	(window as unknown as HappyWindow).happyDOM.setViewport({ width, height: 768 });
}

function noop(): void {}

/** A bottom sheet of the kit is open: its sheet carries the mark of vaul. */
function hasSheet(): boolean {
	return document.querySelector("[data-vaul-drawer]") !== null;
}

/** Asks a question of the provider of confirmations, as a handler of an application does. */
function Asker(): React.ReactElement {
	const confirm = useConfirm();
	return (
		<button type="button" onClick={() => void confirm({ title: "Delete the record?" })}>
			Delete
		</button>
	);
}

/** Draws an element under the environment of the test. */
type Draw = (ui: React.ReactElement) => RenderResult;

interface Case {
	/** Draws the component, and opens it as a person opens it. */
	open: (draw: Draw) => void;
	/** Whether it took its form of a phone. */
	isPhoneForm: () => boolean;
}

const CASES: [string, Case][] = [
	[
		"Select",
		{
			open: (draw) => {
				draw(
					<Select
						label="Fruit"
						items={[{ value: "apple", label: "Apple" }]}
						itemValue="value"
						itemLabel="label"
					/>,
				);
				fireEvent.click(screen.getByRole("combobox"));
			},
			isPhoneForm: hasSheet,
		},
	],
	[
		"ColorPicker",
		{
			open: (draw) => {
				const { container } = draw(<ColorPicker label="Color" />);
				const trigger = container.querySelector("button");
				if (trigger === null) throw new Error("ColorPicker drew no trigger");
				fireEvent.click(trigger);
			},
			isPhoneForm: hasSheet,
		},
	],
	[
		"PhoneInput",
		{
			open: (draw) => {
				draw(<PhoneInput defaultCountry="UA" />);
				fireEvent.click(screen.getByRole("button", { name: /^Код країни:/ }));
			},
			isPhoneForm: hasSheet,
		},
	],
	[
		"PickerWrapper",
		{
			open: (draw) => {
				draw(
					<PickerWrapper open onOpenChange={noop} trigger={<button type="button">Date</button>}>
						<p>Panel</p>
					</PickerWrapper>,
				);
			},
			isPhoneForm: hasSheet,
		},
	],
	[
		"DateTimeRangePicker",
		{
			open: (draw) => {
				draw(
					<DateFormatterProvider timeZone="Europe/Kyiv">
						<DateTimeRangePicker variant="inline" />
					</DateFormatterProvider>,
				);
			},
			// One month in the grid on a phone, two on a desktop.
			isPhoneForm: () => document.querySelectorAll("[role='grid']").length === 1,
		},
	],
	[
		"DialogShell",
		{
			open: (draw) => {
				draw(
					<DialogShell open onClose={noop} title="Choose">
						<p>Body</p>
					</DialogShell>,
				);
			},
			isPhoneForm: hasSheet,
		},
	],
	[
		"PreviewShell",
		{
			open: (draw) => {
				draw(
					<ConfirmProvider>
						<PreviewShell open onClose={noop} title="Record">
							<p>Body</p>
						</PreviewShell>
					</ConfirmProvider>,
				);
			},
			isPhoneForm: hasSheet,
		},
	],
	[
		"ConfirmProvider",
		{
			open: (draw) => {
				draw(
					<ConfirmProvider surface="auto">
						<Asker />
					</ConfirmProvider>,
				);
				fireEvent.click(screen.getByRole("button", { name: "Delete" }));
			},
			isPhoneForm: hasSheet,
		},
	],
];

/** The environment of this window, in the given layout mode. */
function InLayout({
	layoutMode,
	children,
}: {
	layoutMode: LayoutMode;
	children: React.ReactNode;
}): React.ReactElement {
	return (
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode }}>
			{children}
		</EnvironmentContext.Provider>
	);
}

/** Opens a case under the given layout mode, the rest of the environment as this window has it. */
function openIn(layoutMode: LayoutMode, { open }: Case): void {
	open((ui) => render(<InLayout layoutMode={layoutMode}>{ui}</InLayout>));
}

describe.each(CASES)("%s — its form of a phone, by the layout mode", (_name, phoneCase) => {
	it("takes the form of a phone in the layout of a phone, in a window as wide as a desktop's", () => {
		setWindowWidth(1280);
		openIn("mobile", phoneCase);

		expect(phoneCase.isPhoneForm()).toBe(true);
	});

	it("takes the form of a desktop in the layout of a desktop, in a window as narrow as a phone's", () => {
		setWindowWidth(390);
		openIn("desktop", phoneCase);

		expect(phoneCase.isPhoneForm()).toBe(false);
	});
});
