// @vitest-environment happy-dom

import { act, cleanup, render } from "@testing-library/react";
import { catalogFixture } from "@verstat/contract/testing";
import { useEffect } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { setupTestI18n } from "../test/render.js";
import type { FormDataPort } from "./form-data-port.js";
import type { FieldAttribute } from "./types.js";
import { type EntityFormApi, useEntityForm } from "./use-entity-form.js";

// The closing of a form tells whether anything was changed inside: when the form closes itself, and
// when it was taken off the page before it could, by the button "Back" or with the preview around it.
// In the second case it tells only what hasn't been told: a saving has come through `onSaved` already,
// and to repeat it would read the data twice.

beforeAll(() => void setupTestI18n());

afterEach(cleanup);

const plain = (text: string): FieldAttribute => ({ label: text });

const attributes = {
	name: plain("Name"),
	price: plain("Price"),
	duration: plain("Duration"),
	color: plain("Color"),
	comment: plain("Comment"),
	isActive: plain("Available"),
};

/** A port that saves all that it is given. */
function savingPort(): FormDataPort {
	return { submit: vi.fn(async () => ({ id: "saved" })) };
}

interface Harness {
	form: EntityFormApi;
	onClose: ReturnType<typeof vi.fn>;
	onSaved: ReturnType<typeof vi.fn>;
	unmount: () => void;
}

interface CreationProps {
	view: { form: EntityFormApi };
	port: FormDataPort;
	onClose: (changed: boolean) => void;
	onSaved: (saved: unknown) => void;
}

/** A form of creation with one field filled in: just enough for a saving to pass. */
function Creation({ view, ...options }: CreationProps) {
	const form = useEntityForm({ model: catalogFixture, attributes, ...options });
	view.form = form;
	const { register, setValue } = form;
	useEffect(() => register("name"), [register]);
	useEffect(() => setValue("name", "Repair"), [setValue]);
	return null;
}

function mountForm(): Harness {
	const onClose = vi.fn();
	const onSaved = vi.fn();
	const view = {} as { form: EntityFormApi };

	const { unmount } = render(
		<Creation view={view} port={savingPort()} onClose={onClose} onSaved={onSaved} />,
	);
	return {
		get form() {
			return view.form;
		},
		onClose,
		onSaved,
		unmount,
	};
}

describe("the closing of a form", () => {
	it("by its button, with nothing changed, gives onClose(false)", () => {
		const harness = mountForm();

		act(() => harness.form.close());

		expect(harness.onClose).toHaveBeenCalledTimes(1);
		expect(harness.onClose).toHaveBeenCalledWith(false);
	});

	it("by its button, after a change inside, gives onClose(true), and leaving doesn't repeat it", () => {
		const harness = mountForm();
		act(() => harness.form.notifyNestedChange());

		act(() => harness.form.close());
		harness.unmount();

		expect(harness.onClose).toHaveBeenCalledTimes(1);
		expect(harness.onClose).toHaveBeenCalledWith(true);
	});

	it("taken off the page after a change inside, gives onClose(true) itself", () => {
		// "Back" has closed the overlay by its address: nobody pressed the button, and a customer was
		// created by a "+" already.
		const harness = mountForm();
		act(() => harness.form.notifyNestedChange());

		harness.unmount();

		expect(harness.onClose).toHaveBeenCalledTimes(1);
		expect(harness.onClose).toHaveBeenCalledWith(true);
	});

	it("taken off the page with nothing changed, is silent", () => {
		const harness = mountForm();

		harness.unmount();

		expect(harness.onClose).not.toHaveBeenCalled();
	});

	it("saved and taken off, is silent: the change has come through onSaved", async () => {
		const harness = mountForm();
		await act(() => harness.form.submit());
		expect(harness.onSaved).toHaveBeenCalledTimes(1);

		harness.unmount();

		expect(harness.onClose).not.toHaveBeenCalled();
	});

	it("saved, changed inside and then taken off, tells what hasn't been told", async () => {
		const harness = mountForm();
		await act(() => harness.form.submit());
		act(() => harness.form.notifyNestedChange());

		harness.unmount();

		expect(harness.onClose).toHaveBeenCalledTimes(1);
		expect(harness.onClose).toHaveBeenCalledWith(true);
	});
});
