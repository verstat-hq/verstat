// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ApiError } from "@verstat/api-client";
import { ErrorCode, TransportErrorCode, type ValidationErrorDetail } from "@verstat/contract";
import type { catalogFixture } from "@verstat/contract/testing";
import { TimePicker } from "@verstat/ui";
import { zIsoDuration, zPlainDate, zPrice } from "@verstat/values";
import { useEffect } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { Providers, setupTestI18n } from "../test/render.js";
import { ControlKind } from "./control-kind.js";
import { Field, FormProvider, useEntityFormContext } from "./Field.js";
import type { FormDataPort } from "./form-data-port.js";
import type {
	FieldAttribute,
	FieldControlProps,
	FormAttributes,
	FormSchemaSource,
} from "./types.js";
import {
	type EntityFormApi,
	type UseEntityFormOptions,
	type UsePortFormOptions,
	useEntityForm,
} from "./use-entity-form.js";

// The engine of a form on the real controls of the kit: what a person sees under a field, what goes
// to the server, and what happens when it refuses.

beforeAll(() => void setupTestI18n());
afterEach(cleanup);

const label = (text: string): FieldAttribute => ({ label: text });

interface MountOptions<S extends FormSchemaSource> {
	model: S;
	attributes: FormAttributes<S>;
	/** The fields of the layout; all of them, without it. */
	show?: string[];
	port?: Partial<FormDataPort>;
	entityId?: string;
	defaults?: Record<string, unknown>;
	editAfterCreate?: boolean;
	/** A part of the layout beside the fields. */
	inside?: React.ReactNode;
}

interface HarnessProps<S extends FormSchemaSource> {
	view: { form: EntityFormApi };
	names: string[];
	options: UsePortFormOptions<S>;
	inside?: React.ReactNode;
}

function Harness<S extends FormSchemaSource>({ view, names, options, inside }: HarnessProps<S>) {
	const form = useEntityForm(options);
	view.form = form;
	return (
		<FormProvider form={form}>
			{names.map((name) => (
				<Field key={name} name={name} />
			))}
			{inside}
			<output>{form.submitError?.message}</output>
		</FormProvider>
	);
}

function mount<S extends FormSchemaSource>({ show, port, inside, ...options }: MountOptions<S>) {
	const submit = vi.fn<FormDataPort["submit"]>(port?.submit ?? (async () => ({ id: "saved" })));
	const onSaved = vi.fn();
	const onClose = vi.fn();
	const view = {} as { form: EntityFormApi };
	const names = show ?? Object.keys(options.model.createSchema.shape);

	render(
		<Harness
			view={view}
			names={names}
			options={{ ...options, port: { ...port, submit }, onSaved, onClose }}
			inside={inside}
		/>,
		{ wrapper: Providers },
	);
	return {
		get form() {
			return view.form;
		},
		submit,
		/** The body of the first saving. */
		sent: () => submit.mock.calls[0]?.[0],
		onSaved,
		onClose,
		save: () => act(() => view.form.submit()),
		alert: () => document.querySelector("output")?.textContent,
	};
}

const input = (text: string | RegExp) => screen.getByLabelText<HTMLInputElement>(text);

/** Enter a value and leave the field, as a person does. */
function fill(text: string | RegExp, value: string): void {
	fireEvent.focus(input(text));
	fireEvent.change(input(text), { target: { value } });
	fireEvent.blur(input(text));
}

/** Type a value letter by letter: between two of them the form gives its value back to the control. */
function type(text: string | RegExp, value: string): void {
	fireEvent.focus(input(text));
	for (let length = 1; length <= value.length; length++) {
		fireEvent.change(input(text), { target: { value: value.slice(0, length) } });
	}
	fireEvent.blur(input(text));
}

function refusal(details: ValidationErrorDetail[]): ApiError {
	return new ApiError(ErrorCode.ValidationError, "refused", 409, details);
}

const orderModel = {
	createSchema: z.object({
		title: z.string().trim().min(3),
		weight: z.number(),
		count: z.number().int().nullish(),
	}),
} satisfies FormSchemaSource;

const orderAttributes: FormAttributes<typeof orderModel> = {
	title: label("Title"),
	weight: label("Weight"),
	count: label("Count"),
};

const order = { model: orderModel, attributes: orderAttributes };

describe("numbers", () => {
	it("keep their fraction when the model names no step", async () => {
		const { save, sent } = mount(order);
		fill(/Title/, "Table");
		fill(/Weight/, "10,4");

		expect(input(/Weight/).value).toBe("10.4");
		await save();
		expect(sent()).toMatchObject({ weight: 10.4 });
	});

	it.each([
		["0.1", 0.1],
		["1234567.891", 1234567.891],
		["0.0000001", 1e-7],
		["12", 12],
	])("typed as %s go as they are", async (typed, expected) => {
		const { save, sent } = mount(order);
		fill(/Title/, "Table");
		fill(/Weight/, typed);

		await save();
		expect(sent()).toMatchObject({ weight: expected });
	});

	it("whole by the model are made whole when the field is left", async () => {
		const { save, sent } = mount(order);
		fill(/Title/, "Table");
		fill(/Weight/, "1");
		fill(/Count/, "10,4");

		expect(input(/Count/).value).toBe("10");
		await save();
		expect(sent()).toMatchObject({ count: 10 });
	});

	it.each([
		["10,374", "10.37"],
		["10.375", "10.38"],
	])("of money typed as %s show what is sent, %s", async (typed, expected) => {
		const { save, sent } = mount({
			model: { createSchema: z.object({ price: zPrice }) },
			attributes: { price: label("Price") },
		});
		type(/Price/, typed);

		expect(input(/Price/).value).toBe(expected);
		await save();
		expect(sent()).toEqual({ price: expected });
	});

	it("aren't changed by passing through their field: the answer of the server stays", async () => {
		const { form, save } = mount({
			...order,
			port: { submit: async () => Promise.reject(refusal([{ field: "weight", code: "IN_USE" }])) },
		});
		fill(/Title/, "Table");
		fill(/Weight/, "5");
		await save();
		expect(screen.getByText(/already taken/)).toBeDefined();

		fireEvent.focus(input(/Weight/));
		fireEvent.blur(input(/Weight/));
		expect(screen.getByText(/already taken/)).toBeDefined();
		expect(form.isUserEdited("count")).toBe(false);

		fill(/Weight/, "6");
		expect(screen.queryByText(/already taken/)).toBeNull();
	});
});

describe("when an error is shown", () => {
	it("an empty required field: after 'Save', and not when a person passes by", async () => {
		const { save, submit } = mount(order);
		fireEvent.focus(input(/Title/));
		fireEvent.blur(input(/Title/));
		expect(screen.queryByText("Fill in this field")).toBeNull();

		await save();
		expect(screen.getAllByText("Fill in this field")).toHaveLength(2);
		expect(submit).not.toHaveBeenCalled();
	});

	it("a wrong value: when the field is left, and it goes away as soon as it is corrected", () => {
		mount(order);
		fireEvent.change(input(/Title/), { target: { value: "ab" } });
		expect(screen.queryByText("At least 3 characters")).toBeNull();

		fireEvent.blur(input(/Title/));
		expect(screen.getByText("At least 3 characters")).toBeDefined();

		fireEvent.change(input(/Title/), { target: { value: "abc" } });
		expect(screen.queryByText("At least 3 characters")).toBeNull();
	});

	it("an empty field that is being filled in: not until the person is done", async () => {
		const { save } = mount(order);
		await save();

		fireEvent.change(input(/Title/), { target: { value: "a" } });
		expect(screen.queryByText("At least 3 characters")).toBeNull();

		fireEvent.blur(input(/Title/));
		expect(screen.getByText("At least 3 characters")).toBeDefined();
	});

	it("a saving that didn't pass puts the focus into the first field with an error", async () => {
		const { save } = mount(order);
		fill(/Title/, "Table");
		await save();
		expect(document.activeElement).toBe(input(/Weight/));
	});

	it("a refusal of the server puts it into the field that was refused", async () => {
		const { save } = mount({
			...order,
			port: { submit: async () => Promise.reject(refusal([{ field: "title", code: "IN_USE" }])) },
		});
		fill(/Title/, "Table");
		fill(/Weight/, "1");
		await save();
		await waitFor(() => expect(document.activeElement).toBe(input(/Title/)));
	});
});

describe("what isn't filled in", () => {
	const model = {
		createSchema: z.object({
			agreed: z.boolean(),
			rate: z.number().min(2).max(9),
			nick: z.string().min(2).optional(),
			note: z.string().nullish(),
			subscribed: z.boolean().nullish(),
		}),
	} satisfies FormSchemaSource;
	const attributes: FormAttributes<typeof model> = {
		agreed: label("Agreed"),
		rate: { label: "Rate", control: ControlKind.Slider },
		nick: label("Nick"),
		note: label("Note"),
		subscribed: label("Newsletter"),
	};

	it("a switch and a slider send what a person sees, and 'not said' stays unsaid", async () => {
		const { save, sent } = mount({ model, attributes });
		await save();
		expect(sent()).toEqual({ agreed: false, rate: 2 });
	});

	it("erased at a creation, isn't sent where the schema takes no null", async () => {
		const { save, sent } = mount({ model, attributes });
		fill(/Nick/, "An");
		fill(/Nick/, "");
		fill(/Note/, "x");
		fill(/Note/, "");
		await save();
		expect(sent()).toEqual({ agreed: false, rate: 2, note: null });
	});

	it("erased at a change, is null where the schema takes it, and an error where it doesn't", async () => {
		const record = { agreed: true, rate: 3, nick: "Ann", note: "x", subscribed: null };
		const { save, submit, sent } = mount({
			model,
			attributes,
			entityId: "1",
			port: { load: async () => record },
		});
		await waitFor(() => expect(input(/Nick/).value).toBe("Ann"));

		fill(/Nick/, "");
		fill(/Note/, "");
		await save();
		expect(submit).not.toHaveBeenCalled();
		expect(screen.getByText("Fill in this field")).toBeDefined();

		fill(/Nick/, "Ann");
		await save();
		expect(sent()).toEqual({ note: null });
	});

	it("is checked by the model alone: a rule given as a prop marks the field, and stops nothing", async () => {
		const { save, sent } = mount({
			model,
			attributes: { ...attributes, nick: { label: "Nick", controlProps: { required: true } } },
			show: ["agreed", "rate", "nick"],
			inside: <Field name="note" required />,
		});
		expect(input(/Nick/).getAttribute("aria-required")).toBe("true");
		expect(input(/Note/).getAttribute("aria-required")).toBe("true");
		await save();
		expect(sent()).toEqual({ agreed: false, rate: 2 });
	});
});

describe("a server of the project's own", () => {
	const filled = async (port: Partial<FormDataPort>) => {
		const view = mount({ ...order, port });
		fill(/Title/, "Table");
		fill(/Weight/, "1");
		await view.save();
		return view;
	};

	// `null` is what the hook of an entity gives for a refusal, and in a port nobody can tell: the
	// documents send such a hook to `entity`.
	it.each([undefined, null])("that has returned, has saved, with %s too", async (answer) => {
		const { onSaved, form } = await filled({ submit: async () => answer });
		expect(onSaved).toHaveBeenCalledTimes(1);
		expect(form.isDirty).toBe(false);
	});

	it("that threw: the form says so, keeps what was entered, and can try again", async () => {
		const log = vi.spyOn(console, "error").mockImplementation(() => {});
		let isDown = true;
		const view = await filled({
			submit: async () => {
				if (isDown) throw new Error("Network request failed");
			},
		});
		expect(view.onSaved).not.toHaveBeenCalled();
		expect(view.alert()).toBe("Network request failed");
		expect(input(/Title/).value).toBe("Table");
		expect(view.form.isSubmitting).toBe(false);
		// It may be a mistake in the port itself, which the words on the screen don't tell.
		expect(log).toHaveBeenCalledTimes(1);
		log.mockRestore();

		isDown = false;
		await view.save();
		expect(view.alert()).toBe("");
		expect(view.onSaved).toHaveBeenCalledTimes(1);
	});

	it("that refused a field the layout doesn't have: the refusal doesn't vanish", async () => {
		const log = vi.spyOn(console, "error").mockImplementation(() => {});
		const view = await filled({
			submit: async () => Promise.reject(refusal([{ field: "elsewhere", code: "IN_USE" }])),
		});
		expect(view.alert()).toBe("refused");
		// An answer of a server is no mistake of the code.
		expect(log).not.toHaveBeenCalled();
		log.mockRestore();
	});

	it("whose request was cancelled: that is no refusal", async () => {
		const view = await filled({
			submit: async () => Promise.reject(new ApiError(TransportErrorCode.Aborted, "aborted")),
		});
		expect(view.alert()).toBe("");
		expect(view.onSaved).not.toHaveBeenCalled();
	});

	it("gets one request from two presses in a row", async () => {
		const view = mount(order);
		fill(/Title/, "Table");
		fill(/Weight/, "1");
		await act(async () => {
			await Promise.all([view.form.submit(), view.form.submit()]);
		});
		expect(view.submit).toHaveBeenCalledTimes(1);
	});
});

describe("reading the record", () => {
	it("that couldn't be read: the form says so, and a second try reads it again", async () => {
		const silence = vi.spyOn(console, "error").mockImplementation(() => {});
		let isDown = true;
		const view = mount({
			...order,
			entityId: "1",
			port: {
				load: async () => {
					if (isDown) throw new Error("down");
					return { title: "Table", weight: 1, count: null };
				},
			},
		});
		await waitFor(() => expect(view.form.loadFailed).toBe(true));
		expect(view.form.canSubmit).toBe(false);

		isDown = false;
		act(() => view.form.reload());
		await waitFor(() => expect(view.form.isLoaded).toBe(true));
		expect(input(/Title/).value).toBe("Table");
		silence.mockRestore();
	});

	it("after a creation goes on with a change of what was created", async () => {
		const load = vi.fn(async () => ({ title: "Table", weight: 1, count: null }));
		const view = mount({ ...order, editAfterCreate: true, port: { load } });
		fill(/Title/, "Table");
		fill(/Weight/, "1");
		await view.save();

		await waitFor(() => expect(view.form.mode).toBe("edit"));
		expect(load).toHaveBeenCalledWith("saved");
		// The form is still open: the screen learns of the record when it is closed.
		expect(view.onSaved).not.toHaveBeenCalled();
		await waitFor(() => expect(view.form.isLoaded).toBe(true));
		act(() => view.form.close());
		expect(view.onClose).toHaveBeenCalledWith(true);
	});

	it("a change sends only what was changed, and asks no server when nothing was", async () => {
		const record = { title: "Table", weight: 1, count: 2 };
		const view = mount({ ...order, entityId: "1", port: { load: async () => record } });
		await waitFor(() => expect(view.form.isLoaded).toBe(true));

		await view.save();
		expect(view.submit).not.toHaveBeenCalled();
		expect(view.onSaved).toHaveBeenCalledWith(record);

		fill(/Count/, "3");
		await view.save();
		expect(view.submit).toHaveBeenCalledWith({ count: 3 }, { mode: "edit", entityId: "1" });
	});
});

describe("whether there is something to lose", () => {
	it("isn't decided by what the form put in itself", () => {
		const { form } = mount(order);
		act(() => form.setValue("title", "Table", { byUser: false }));
		expect(form.isDirty).toBe(false);
	});

	it("there is after something was entered, and there isn't when it is as it was", () => {
		const view = mount(order);
		fill(/Title/, "Table");
		expect(view.form.isDirty).toBe(true);
		fill(/Title/, "");
		expect(view.form.isDirty).toBe(false);
	});
});

const PRICES: Record<string, number> = { wash: 100, repair: 300 };

/** The way the documents give: `form.md`, "Values from the code". */
function ServicePrice() {
	const { mode, values, setValue, isUserEdited } = useEntityFormContext();
	const service = values.service as string;
	useEffect(() => {
		if (mode === "edit" && !isUserEdited("service")) return;
		if (isUserEdited("price")) return;
		const price = PRICES[service];
		if (price !== undefined) setValue("price", price, { byUser: false });
	}, [mode, service, setValue, isUserEdited]);
	return null;
}

describe("a value that follows from another field", () => {
	const model = {
		createSchema: z.object({ service: z.string(), price: z.number() }),
	} satisfies FormSchemaSource;
	const attributes = { service: label("Service"), price: label("Price") };

	it("comes at a creation, and stays what a person has written", () => {
		const view = mount({ model, attributes, inside: <ServicePrice /> });
		fill(/Service/, "wash");
		expect(view.form.values.price).toBe(100);
		fill(/Service/, "repair");
		expect(view.form.values.price).toBe(300);

		fill(/Price/, "250");
		fill(/Service/, "wash");
		expect(view.form.values.price).toBe(250);
	});

	it("leaves the saved one at a change, until another source is chosen", async () => {
		const load = async () => ({ service: "wash", price: 80 });
		const view = mount({
			model,
			attributes,
			entityId: "1",
			port: { load },
			inside: <ServicePrice />,
		});
		await waitFor(() => expect(view.form.isLoaded).toBe(true));
		expect(view.form.values.price).toBe(80);

		fill(/Service/, "repair");
		expect(view.form.values.price).toBe(300);
	});
});

describe("the hint of an empty control", () => {
	it("stands in every control that has a place for it", () => {
		const model = {
			createSchema: z.object({ day: zPlainDate, length: zIsoDuration, phone: z.string() }),
		} satisfies FormSchemaSource;
		mount({
			model,
			attributes: {
				day: { label: "Day", placeholder: "Any day" },
				length: { label: "Length", placeholder: "Any length" },
				phone: {
					label: "Phone",
					placeholder: "Any phone",
					control: ControlKind.Phone,
					controlProps: { defaultCountry: "UA" },
				},
			},
		});

		for (const hint of ["Any day", "Any length", "Any phone"]) {
			const found = screen.queryByText(hint) ?? screen.queryByPlaceholderText(hint);
			expect(found, hint).not.toBeNull();
		}
	});
});

/** A list, which a form doesn't draw by itself. */
function Tags({ value, onChange, onBlur, errorMessage }: FieldControlProps) {
	return (
		<>
			<button
				type="button"
				onClick={() => {
					onChange([...(value ?? []), "new"]);
					onBlur();
				}}
			>
				Add
			</button>
			<em>{errorMessage}</em>
		</>
	);
}

describe("a control of the project's own", () => {
	const model = {
		createSchema: z.object({ startsAt: z.string(), tags: z.array(z.string()).min(1) }),
	} satisfies FormSchemaSource;

	it("is one of the kit as it is, or a component for a list", async () => {
		const { save, sent } = mount({
			model,
			attributes: {
				startsAt: { label: "Start", control: TimePicker },
				tags: { label: "Tags", control: Tags },
			},
			defaults: { startsAt: "15:30" },
		});
		expect(screen.getByText("Start")).toBeDefined();
		await save();
		expect(document.querySelector("em")?.textContent).toBe("Fill in this field");

		fireEvent.click(screen.getByText("Add"));
		expect(document.querySelector("em")?.textContent).toBe("");
		await save();
		expect(sent()).toEqual({ startsAt: "15:30", tags: ["new"] });
	});

	it("is needed by a list in a layout, and not by one that is only in the model", () => {
		const silence = vi.spyOn(console, "error").mockImplementation(() => {});
		const attributes = { startsAt: label("Start"), tags: label("Tags") };

		expect(() => mount({ model, attributes, show: ["startsAt"] })).not.toThrow();
		expect(() => mount({ model, attributes })).toThrow(/tags.*control/s);
		silence.mockRestore();
	});
});

describe("the way to the data sets the type of what was saved", () => {
	it("gives onSaved of a form of an entity its record, and not unknown", () => {
		// A check of the types: the line below doesn't compile if `saved` loses its type.
		const options: Pick<UseEntityFormOptions<typeof catalogFixture>, "onSaved"> = {
			onSaved: (saved) => {
				const name: string = saved.name;
				expect(typeof name).toBe("string");
			},
		};
		expect(options.onSaved).toBeTypeOf("function");
	});
});
