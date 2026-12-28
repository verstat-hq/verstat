// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { useState } from "react";
import { createPortal } from "react-dom";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
	detectEnvironmentState,
	EnvironmentContext,
	type LayoutMode,
} from "../../../environment/index.js";
import { uiLocales } from "../../../locales/index.js";
import { Input } from "../../controls/Input/index.js";
import { NumberInput } from "../../controls/NumberInput/index.js";
import { Textarea } from "../../controls/Textarea/index.js";
import { FormShell, type FormShellProps } from "./FormShell.js";

beforeAll(() => {
	setupI18n({
		supportedLngs: [AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

const save = vi.fn();
beforeEach(() => save.mockReset());
afterEach(cleanup);

function noop(): void {}

function open(
	children: React.ReactNode,
	props: Partial<FormShellProps> = {},
	layoutMode: LayoutMode = "desktop",
): void {
	render(
		<EnvironmentContext.Provider value={{ ...detectEnvironmentState(), layoutMode }}>
			<FormShell
				open
				onClose={noop}
				title="Client"
				primaryAction={{ label: "Save", onClick: save }}
				secondaryAction={{ label: "Cancel", onClick: noop }}
				{...props}
			>
				{children}
			</FormShell>
		</EnvironmentContext.Provider>,
	);
}

/** Enter in a field, and the moment after it. Returns what the browser would still do by itself. */
async function enter(name: string, init: KeyboardEventInit = {}): Promise<boolean> {
	const isLeft = fireEvent.keyDown(screen.getByLabelText(name), { key: "Enter", ...init });
	await act(() => new Promise((resolve) => setTimeout(resolve)));
	return isLeft;
}

/** A form with a field that settles what is typed in it. */
function Pieces(): React.ReactElement {
	const [pieces, setPieces] = useState<number | null>(null);
	return (
		<EnvironmentContext.Provider value={detectEnvironmentState()}>
			<FormShell open onClose={noop} primaryAction={{ label: "Save", onClick: () => save(pieces) }}>
				<NumberInput aria-label="Pieces" multipleOf={1} value={pieces} onChange={setPieces} />
			</FormShell>
		</EnvironmentContext.Provider>
	);
}

describe("FormShell — Enter saves", () => {
	it.each<LayoutMode>(["desktop", "mobile"])("in a field, in the layout %s", async (layout) => {
		open(<Input aria-label="Name" />, {}, layout);
		await enter("Name");
		expect(save).toHaveBeenCalledTimes(1);
	});

	it("saves the number the field has settled on the same Enter", async () => {
		render(<Pieces />);
		fireEvent.change(screen.getByLabelText("Pieces"), { target: { value: "10.4" } });
		await enter("Pieces");
		expect(save).toHaveBeenCalledExactlyOnceWith(10);
	});

	it.each([
		["disabled", { disabled: true }],
		["loading", { loading: true }],
	])("not while the button is %s", async (_name, state) => {
		open(<Input aria-label="Name" />, {
			primaryAction: { label: "Save", onClick: save, ...state },
		});
		await enter("Name");
		expect(save).not.toHaveBeenCalled();
	});

	it("not by the actions of the caller's own, which come in place of the button", async () => {
		open(<Input aria-label="Name" />, { actions: <button type="button">Next</button> });
		await enter("Name");
		expect(save).not.toHaveBeenCalled();
	});

	it("not in a field of several lines, nor on a checkbox, nor in one that opens a panel", async () => {
		open(
			<>
				<Textarea aria-label="Note" />
				<input type="checkbox" aria-label="Agree" />
				<Input aria-label="Date" readOnly />
			</>,
		);
		for (const name of ["Note", "Agree", "Date"]) await enter(name);
		expect(save).not.toHaveBeenCalled();
	});

	it("not by an Enter that ends a word being composed, is held, or comes with another key", async () => {
		open(<Input aria-label="Name" />);
		await enter("Name", { isComposing: true });
		await enter("Name", { repeat: true });
		await enter("Name", { ctrlKey: true });
		expect(save).not.toHaveBeenCalled();
	});

	it("not where the field takes the key for itself", async () => {
		open(<Input aria-label="Tag" onKeyDown={(event) => event.preventDefault()} />);
		await enter("Tag");
		expect(save).not.toHaveBeenCalled();
	});

	it("not in a panel of a field, which stands elsewhere in the document", async () => {
		open(createPortal(<input aria-label="Search" />, document.body));
		await enter("Search");
		expect(save).not.toHaveBeenCalled();
	});

	it("leaves a form of the caller's own to the browser", async () => {
		open(
			<form>
				<Input aria-label="Name" />
			</form>,
		);
		expect(await enter("Name")).toBe(true);
		expect(save).not.toHaveBeenCalled();
	});
});
