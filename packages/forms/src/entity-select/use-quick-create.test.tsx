// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { FormProvider } from "../entity-form/Field.js";
import type { EntityFormApi } from "../entity-form/use-entity-form.js";
import { setupTestI18n } from "../test/render.js";
import { type QuickCreateFormProps, useQuickCreate } from "./use-quick-create.js";

// A creation by a "+" is a change in the database, and the form the select stands in has to know of
// it. Closed without saving, it still gives `changed`, and the screen behind reads its data again: a
// customer created on the way would otherwise be missing from the collection.

beforeAll(() => void setupTestI18n());

afterEach(cleanup);

/** A form of creation in a select: to save, or to close, with a change inside or without. */
function QuickForm({ onSaved, onClose, open, onExited }: QuickCreateFormProps<{ id: string }>) {
	return (
		<>
			<output>{open ? "open" : "leaving"}</output>
			<button type="button" onClick={onExited}>
				exited
			</button>
			{/* The select answers by a promise: it fails when its list couldn't be read again. */}
			<button
				type="button"
				onClick={() => Promise.resolve(onSaved({ id: "c-new" })).catch(() => {})}
			>
				save
			</button>
			<button type="button" onClick={() => onClose(true)}>
				close-changed
			</button>
			<button type="button" onClick={() => onClose(false)}>
				close
			</button>
		</>
	);
}

interface Spies {
	reload: () => Promise<unknown>;
	onChange: (value: unknown) => void;
}

function Select({ reload, onChange }: Spies) {
	const quick = useQuickCreate({ enabled: true, Form: QuickForm, reload, onChange });
	return (
		<>
			<button type="button" onClick={quick.action?.onClick}>
				plus
			</button>
			{quick.formNode}
		</>
	);
}

/** A choice of several, one of them chosen at the start. */
function SeveralSelect({ reload }: Pick<Spies, "reload">) {
	const [value, onChange] = useState<string[]>(["a"]);
	const quick = useQuickCreate({
		enabled: true,
		Form: QuickForm,
		reload,
		value,
		multiple: true,
		onChange,
	});
	return (
		<>
			<button type="button" onClick={quick.action?.onClick}>
				plus
			</button>
			<button type="button" onClick={() => onChange((chosen) => [...chosen, "b"])}>
				one more
			</button>
			<em>{value.join(" ")}</em>
			{quick.formNode}
		</>
	);
}

/** The form around the select: of all that it gives only the mark of a change is needed here. */
function enclosingForm() {
	const notifyNestedChange = vi.fn();
	return { form: { notifyNestedChange } as unknown as EntityFormApi, notifyNestedChange };
}

function spies(): Spies {
	return { reload: vi.fn(() => Promise.resolve()), onChange: vi.fn() };
}

describe("useQuickCreate", () => {
	it("marks the form around as changed when a record is created", async () => {
		const { form, notifyNestedChange } = enclosingForm();
		const { reload, onChange } = spies();
		render(
			<FormProvider form={form}>
				<Select reload={reload} onChange={onChange} />
			</FormProvider>,
		);

		fireEvent.click(screen.getByText("plus"));
		fireEvent.click(screen.getByText("save"));
		await vi.waitFor(() => expect(onChange).toHaveBeenCalledWith("c-new"));

		expect(notifyNestedChange).toHaveBeenCalledTimes(1);
		expect(reload).toHaveBeenCalledTimes(1);
	});

	it("marks it too when the form of creation was closed with a change inside", () => {
		const { form, notifyNestedChange } = enclosingForm();
		const { reload, onChange } = spies();
		render(
			<FormProvider form={form}>
				<Select reload={reload} onChange={onChange} />
			</FormProvider>,
		);

		fireEvent.click(screen.getByText("plus"));
		fireEvent.click(screen.getByText("close-changed"));

		expect(notifyNestedChange).toHaveBeenCalledTimes(1);
		expect(reload).toHaveBeenCalledTimes(1);
	});

	it("doesn't when it was closed with nothing changed", () => {
		const { form, notifyNestedChange } = enclosingForm();
		const { reload, onChange } = spies();
		render(
			<FormProvider form={form}>
				<Select reload={reload} onChange={onChange} />
			</FormProvider>,
		);

		fireEvent.click(screen.getByText("plus"));
		fireEvent.click(screen.getByText("close"));

		expect(notifyNestedChange).not.toHaveBeenCalled();
		expect(reload).not.toHaveBeenCalled();
	});

	it("lets a closed form play its leaving, and takes it away after that", () => {
		const { reload, onChange } = spies();
		render(<Select reload={reload} onChange={onChange} />);
		fireEvent.click(screen.getByText("plus"));
		expect(screen.getByText("open")).toBeDefined();

		fireEvent.click(screen.getByText("close"));
		expect(screen.getByText("leaving")).toBeDefined();

		fireEvent.click(screen.getByText("exited"));
		expect(screen.queryByText("leaving")).toBeNull();
	});

	it("works outside a form: there is nobody to mark", async () => {
		const { reload, onChange } = spies();
		render(<Select reload={reload} onChange={onChange} />);

		fireEvent.click(screen.getByText("plus"));
		fireEvent.click(screen.getByText("save"));

		await vi.waitFor(() => expect(onChange).toHaveBeenCalledWith("c-new"));
	});

	it("chooses what was created even when the list couldn't be read again", async () => {
		const onChange = vi.fn();
		// The hook of an entity doesn't throw, and a list of the project's own may.
		render(<Select reload={() => Promise.reject(new Error("down"))} onChange={onChange} />);

		fireEvent.click(screen.getByText("plus"));
		fireEvent.click(screen.getByText("save"));

		await vi.waitFor(() => expect(onChange).toHaveBeenCalledWith("c-new"));
	});

	it("adds to the choice of several as it is by then, and not as it was at the saving", async () => {
		let finishReading = () => {};
		const reload = () => new Promise<void>((resolve) => (finishReading = resolve));
		render(<SeveralSelect reload={reload} />);

		fireEvent.click(screen.getByText("plus"));
		fireEvent.click(screen.getByText("save"));
		fireEvent.click(screen.getByText("one more"));
		await act(async () => finishReading());

		expect(document.querySelector("em")?.textContent).toBe("a b c-new");
	});
});
