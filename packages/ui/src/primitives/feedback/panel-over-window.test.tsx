// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { useState } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { uiLocales } from "../../locales/index.js";
import { BottomSheet } from "./BottomSheet/index.js";
import { Modal } from "./Modal/index.js";
import { SideDrawer } from "./SideDrawer/index.js";

/**
 * A window with a panel of the kit open over it: Esc and a press outside are for the panel alone.
 *
 * Radix gives Esc to the upper layer, but each copy of `@radix-ui/react-dismissable-layer` has a list
 * of layers of its own. A project whose lock file is older than the kit may hold two copies, one under
 * the windows and one under the panels: each takes its own layer for the upper one, and Esc in an open
 * list closed the form as well. So every case runs with one copy and with two.
 */

const loadPanels = async () => ({
	radix: await import("@radix-ui/react-popover"),
	...(await import("../../environment/index.js")),
	...(await import("../selectors/Select/index.js")),
	...(await import("../selectors/ColorPicker/index.js")),
	...(await import("../pickers/DatePicker/index.js")),
	...(await import("../controls/PhoneInput/index.js")),
	...(await import("../menu/Menu/index.js")),
	...(await import("../display/Tooltip/index.js")),
	...(await import("./Popover/index.js")),
});
type Panels = Awaited<ReturnType<typeof loadPanels>>;

const copies = {} as Record<"one copy" | "two copies", Panels>;

beforeAll(async () => {
	copies["one copy"] = await loadPanels();
	// The modules are read anew: these panels have a layer that the windows above know nothing of.
	vi.resetModules();
	copies["two copies"] = await loadPanels();
	// As long as a test may take: CI loads the panels twice beside every other package.
}, 30_000);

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

it("has two copies of Radix to test with", () => {
	expect(copies["two copies"].radix.Content).not.toBe(copies["one copy"].radix.Content);
});

interface WindowProps {
	open: boolean;
	onClose: () => void;
	children: React.ReactNode;
}

const WINDOWS: [string, (props: WindowProps) => React.ReactElement][] = [
	["Modal", (props) => <Modal title="Window" {...props} />],
	["SideDrawer", (props) => <SideDrawer title="Window" {...props} />],
	["BottomSheet", (props) => <BottomSheet title="Window" {...props} />],
];

const button = () => screen.getByRole("button", { name: "Open" });
const choice = () => screen.getByRole("combobox");

/** Each panel of the kit with what opens it. */
const PANELS: [string, (panels: Panels) => React.ReactElement, () => HTMLElement][] = [
	[
		"Select",
		({ Select }) => (
			<Select
				aria-label="Open"
				items={[{ value: "a", label: "First" }]}
				itemValue="value"
				itemLabel="label"
				value={null}
				onChange={() => {}}
			/>
		),
		choice,
	],
	["ColorPicker", ({ ColorPicker }) => <ColorPicker />, choice],
	[
		"DatePicker",
		({ DatePicker }) => <DatePicker placeholder="Open" onChange={() => {}} />,
		() => screen.getByPlaceholderText("Open"),
	],
	[
		"PhoneInput",
		({ PhoneInput }) => <PhoneInput defaultCountry="UA" onChange={() => {}} />,
		() => screen.getByTitle("Choose a country"),
	],
	[
		"Menu",
		({ Menu }) => (
			<Menu
				label="Menu"
				trigger={<button type="button">Open</button>}
				items={[{ label: "First", onSelect: () => {} }]}
			/>
		),
		button,
	],
	["Popover", ({ Popover }) => <OwnPopover Popover={Popover} />, button],
];

function OwnPopover({ Popover }: Pick<Panels, "Popover">) {
	const [open, setOpen] = useState(false);
	return (
		<Popover
			open={open}
			onOpenChange={setOpen}
			label="Panel"
			trigger={<button type="button">Open</button>}
		>
			<button type="button">Inside</button>
		</Popover>
	);
}

/** Time for Radix to begin to listen: it takes the press that has opened a layer for none of its own. */
const settle = () => act(() => new Promise((done) => setTimeout(done, 5)));

/** The panels that stand open. */
const openPanels = () =>
	document.querySelectorAll(
		"[data-radix-popper-content-wrapper] > [data-state]:not([data-state='closed'])",
	);

function press(target: Element): void {
	fireEvent.pointerDown(target, { button: 0, pointerType: "mouse" });
	fireEvent.mouseDown(target);
	fireEvent.pointerUp(target, { button: 0, pointerType: "mouse" });
	fireEvent.mouseUp(target);
	fireEvent.click(target);
}

describe.each(["one copy", "two copies"] as const)("%s of the layer", (count) => {
	describe.each(WINDOWS)("%s", (_, Window) => {
		async function openWith(panel: (panels: Panels) => React.ReactElement) {
			const onClose = vi.fn();
			const panels = copies[count];
			const { EnvironmentContext, detectEnvironmentState } = panels;
			render(
				<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode: "desktop" }}>
					<Window open onClose={onClose}>
						{panel(panels)}
					</Window>
				</EnvironmentContext.Provider>,
			);
			await settle();
			return onClose;
		}

		describe.each(PANELS)("with %s", (_, panel, opener) => {
			it("Esc closes the panel, and the next one the window", async () => {
				const onClose = await openWith(panel);
				opener().focus();
				fireEvent.click(opener());
				await settle();
				expect(openPanels()).toHaveLength(1);

				fireEvent.keyDown(document.activeElement!, { key: "Escape" });
				await settle();
				expect(openPanels()).toHaveLength(0);
				expect(onClose).not.toHaveBeenCalled();
				expect(document.activeElement).toBe(opener());

				fireEvent.keyDown(document.activeElement!, { key: "Escape" });
				await settle();
				expect(onClose).toHaveBeenCalledOnce();
			});

			it("a press outside closes the panel, and the next one the window", async () => {
				const onClose = await openWith(panel);
				fireEvent.click(opener());
				await settle();
				expect(openPanels()).toHaveLength(1);

				const shade = document.querySelector(".bg-scrim")!;
				press(shade);
				await settle();
				expect(openPanels()).toHaveLength(0);
				expect(onClose).not.toHaveBeenCalled();

				press(shade);
				await settle();
				expect(onClose).toHaveBeenCalledOnce();
			});
		});

		it("Esc closes a hint alone, and a press outside the window at once", async () => {
			const hint = ({ Tooltip }: Panels) => (
				<Tooltip content="Hint" delay={0}>
					<button type="button">Open</button>
				</Tooltip>
			);
			const onClose = await openWith(hint);
			act(() => button().blur());
			act(() => button().focus());
			await settle();
			expect(openPanels()).toHaveLength(1);
			fireEvent.keyDown(button(), { key: "Escape" });
			await settle();
			expect(openPanels()).toHaveLength(0);
			expect(onClose).not.toHaveBeenCalled();

			act(() => button().blur());
			act(() => button().focus());
			await settle();
			expect(openPanels()).toHaveLength(1);
			press(document.querySelector(".bg-scrim")!);
			await settle();
			expect(onClose).toHaveBeenCalledOnce();
		});
	});

	it("a window that can't be closed doesn't shake at what is for its panel", async () => {
		const { EnvironmentContext, detectEnvironmentState, Select } = copies[count];
		render(
			<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode: "desktop" }}>
				<Modal open persistent title="Window" onClose={() => {}}>
					<Select
						aria-label="Open"
						items={[{ value: "a", label: "First" }]}
						itemValue="value"
						itemLabel="label"
						value={null}
						onChange={() => {}}
					/>
				</Modal>
			</EnvironmentContext.Provider>,
		);
		await settle();
		const isShaking = () => document.querySelector('[class*="modal-shake"]') !== null;
		for (const answer of [
			() => fireEvent.keyDown(document.activeElement!, { key: "Escape" }),
			() => press(document.querySelector(".bg-scrim")!),
		]) {
			fireEvent.click(choice());
			await settle();
			expect(openPanels()).toHaveLength(1);
			answer();
			await settle();
			expect(openPanels()).toHaveLength(0);
			expect(isShaking()).toBe(false);
		}
		fireEvent.keyDown(document.activeElement!, { key: "Escape" });
		await settle();
		expect(isShaking()).toBe(true);
	});
});
