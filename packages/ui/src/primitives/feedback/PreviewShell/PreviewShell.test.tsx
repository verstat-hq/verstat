// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	detectEnvironmentState,
	EnvironmentContext,
	type LayoutMode,
} from "../../../environment/index.js";
import { uiLocales } from "../../../locales/index.js";
import { ConfirmProvider } from "../Confirm/index.js";
import { PreviewShell } from "./PreviewShell.js";
import type { PreviewAction } from "./preview-types.js";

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

/** The question of a preview whose action has no text of its own. */
const COMMON = "Confirm the action?";

/** Opens a preview with one action that destroys, chooses it from ⋯, and gives what it calls. */
function removeWith(confirm: PreviewAction["confirm"]): () => void {
	const onSelect = vi.fn();
	render(
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode: "desktop" }}>
			<ConfirmProvider>
				<PreviewShell
					open
					onClose={() => {}}
					title="Record"
					actions={[{ id: "delete", label: "Delete", kind: "destructive", confirm, onSelect }]}
				>
					<p>Content</p>
				</PreviewShell>
			</ConfirmProvider>
		</EnvironmentContext.Provider>,
	);
	fireEvent.click(screen.getByRole("button", { name: "More" }));
	fireEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
	return onSelect;
}

describe("PreviewShell — the question before what destroys", () => {
	it.each([
		["its own text", "Delete the record?"],
		["the common text", undefined],
	])("asks with %s, and does nothing until it is answered", async (_name, confirm) => {
		const onSelect = removeWith(confirm);

		// The question hides the preview under it from the tree of roles.
		await waitFor(() => expect(screen.queryByRole("dialog", { name: "Record" })).toBeNull());
		expect(screen.getByRole("dialog", { name: confirm ?? COMMON })).toBeTruthy();
		expect(onSelect).not.toHaveBeenCalled();
	});

	it("doesn't ask about what can be undone", async () => {
		const onSelect = removeWith(false);

		await waitFor(() => expect(onSelect).toHaveBeenCalledOnce());
		expect(screen.getByRole("dialog", { name: "Record" })).toBeTruthy();
	});
});

describe("PreviewShell — while there is no record to show", () => {
	const preview = (
		props: Partial<React.ComponentProps<typeof PreviewShell>>,
		layoutMode: LayoutMode = "desktop",
	) => (
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode }}>
			<ConfirmProvider>
				<PreviewShell open onClose={() => {}} title="Record" {...props}>
					<p>Content</p>
				</PreviewShell>
			</ConfirmProvider>
		</EnvironmentContext.Provider>
	);
	const dialog = () => screen.getByRole("dialog", { name: "Record" });

	it("shows its skeleton and not the content", () => {
		render(preview({ isLoading: true }));

		expect(dialog().querySelector("[data-skeleton]")).not.toBeNull();
		expect(screen.queryByText("Content")).toBeNull();
	});

	it("offers to try again after an error, when there is a way to", () => {
		const onRetry = vi.fn();
		const error = { message: "The server doesn't answer" };
		const { rerender } = render(preview({ error, onRetry }));
		expect(screen.getByRole("alert").textContent).toContain(error.message);
		fireEvent.click(screen.getByRole("button", { name: uiLocales.en.preview.retry }));
		expect(onRetry).toHaveBeenCalledOnce();

		rerender(preview({ error }));
		expect(screen.queryByRole("button", { name: uiLocales.en.preview.retry })).toBeNull();
	});

	it("offers nothing where the record isn't found: it isn't a failure", () => {
		render(preview({ notFound: true, onRetry: () => {} }));

		expect(dialog().textContent).toContain(uiLocales.en.preview.notFound);
		expect(screen.queryByRole("alert")).toBeNull();
		expect(screen.queryByRole("button", { name: uiLocales.en.preview.retry })).toBeNull();
	});

	// On a phone: happy-dom knows of the exit animation only by the styles of vaul, and without one the
	// shell is gone at once.
	it("doesn't say so of a record deleted from its own preview, on the way out", () => {
		const { rerender } = render(preview({}, "mobile"));
		const shell = dialog();

		rerender(preview({ open: false, notFound: true }, "mobile"));

		expect(shell.isConnected).toBe(true);
		expect(shell.textContent).toContain("Record");
		expect(shell.textContent).not.toContain(uiLocales.en.preview.notFound);
	});

	it("keeps saying so on the way out, where it said so before", () => {
		const { rerender } = render(preview({ notFound: true }, "mobile"));
		const shell = dialog();

		rerender(preview({ open: false, notFound: true }, "mobile"));

		expect(shell.isConnected).toBe(true);
		expect(shell.textContent).toContain(uiLocales.en.preview.notFound);
	});
});

describe("PreviewShell — while the record is read again", () => {
	const RECORD: Partial<React.ComponentProps<typeof PreviewShell>> = {
		actions: [{ id: "edit", label: "Edit", onSelect: () => {} }],
		children: <input aria-label="Comment" />,
	};
	const preview = (
		props: Partial<React.ComponentProps<typeof PreviewShell>>,
		layoutMode: LayoutMode,
	) => (
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode }}>
			<ConfirmProvider>
				<PreviewShell open onClose={() => {}} title="Record" {...RECORD} {...props}>
					{RECORD.children}
				</PreviewShell>
			</ConfirmProvider>
		</EnvironmentContext.Provider>
	);
	const line = () => screen.getByRole("dialog").querySelector("[data-loading-bar]");

	it.each(["desktop", "mobile"] as const)(
		"keeps what was typed in it, and its actions, under a line, on a %s",
		(layoutMode) => {
			const { rerender } = render(preview({}, layoutMode));
			const field = screen.getByLabelText<HTMLInputElement>("Comment");
			field.value = "Typed by a person";
			expect(line()).toBeNull();

			rerender(preview({ isRefreshing: true }, layoutMode));
			expect(screen.getByLabelText("Comment")).toBe(field);
			expect(screen.getByRole("button", { name: "Edit" })).toBeTruthy();
			expect(line()).not.toBeNull();
			expect(field.closest("[aria-busy=true]")).not.toBeNull();

			rerender(preview({}, layoutMode));
			expect(screen.getByLabelText<HTMLInputElement>("Comment").value).toBe("Typed by a person");
			expect(line()).toBeNull();
			expect(field.closest("[aria-busy]")).toBeNull();
		},
	);

	// So that a preview passes the flag of its reading as it is, at the first reading too.
	it.each([
		["the skeleton", { isLoading: true }],
		["an error", { error: { message: "The server doesn't answer" } }],
		["a record that isn't found", { notFound: true }],
	])("draws no line over %s", (_name, state) => {
		render(preview({ ...state, isRefreshing: true }, "desktop"));

		expect(line()).toBeNull();
	});
});

describe("PreviewShell — the actions of the record", () => {
	const REASON = "The work isn't finished";
	const show = (actions: PreviewAction[], layoutMode: LayoutMode = "desktop") =>
		render(
			<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode }}>
				<ConfirmProvider>
					<PreviewShell open onClose={() => {}} title="Order 1042" actions={actions}>
						<p>Content</p>
					</PreviewShell>
				</ConfirmProvider>
			</EnvironmentContext.Provider>,
		);

	it.each(["desktop", "mobile"] as const)("⋯ is a menu of the record, on a %s", (layoutMode) => {
		show([{ id: "delete", label: "Delete", kind: "destructive", onSelect: vi.fn() }], layoutMode);
		fireEvent.click(screen.getByRole("button", { name: "More" }));

		expect(screen.getByRole("menu", { name: "Order 1042" })).toBeTruthy();
	});

	it("a disabled one says why, in the row", async () => {
		const onSelect = vi.fn();
		show([{ id: "print", label: "Print", disabled: REASON, onSelect }]);
		const print = screen.getByRole<HTMLButtonElement>("button", { name: "Print" });
		expect(print.disabled).toBe(true);
		fireEvent.click(print.parentElement as HTMLElement);

		expect((await screen.findByRole("tooltip")).textContent).toBe(REASON);
		expect(onSelect).not.toHaveBeenCalled();
	});

	it("a disabled one says why, in the menu", () => {
		show([
			{ id: "delete", label: "Delete", kind: "destructive", disabled: REASON, onSelect: vi.fn() },
		]);
		fireEvent.click(screen.getByRole("button", { name: "More" }));

		expect(screen.getByRole("menuitem", { name: /Delete/ }).textContent).toContain(REASON);
	});
});
