import type { InferEntity, UseEntityResult } from "@verstat/api-client";
import { type AnyModel, ValidationErrorCode } from "@verstat/contract";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isDevelopment } from "../is-development.js";
import { allowedOptions, isSelectedOptionAllowed } from "./allowed-options.js";
import { checkField, type FieldIssue } from "./check-field.js";
import { useFieldErrorText } from "./field-error-text.js";
import {
	addRegistration,
	countErrorsByLocation,
	type FieldRegistry,
	removeRegistration,
} from "./field-registry.js";
import { type FormDataPort, useFormSource } from "./form-data-port.js";
import {
	buildCreateBody,
	buildPatchBody,
	changedFields,
	type FormValues,
	isBlank,
	seedForCreate,
	seedFromEntity,
} from "./form-values.js";
import { resolveFields, unknownFieldMessage } from "./resolve-fields.js";
import type { FormAttributes, FormSchemaSource, ResolvedField } from "./types.js";

/* ================================
 * The contract
 * ================================ */

interface UseFormOptionsBase<S extends FormSchemaSource, TSaved> {
	model: S;
	attributes: FormAttributes<S>;
	/** Given: a change of that record. Not given: a creation. */
	entityId?: string | null;
	/** What the place that opens the form knows: a date of a calendar, a customer of their own card. */
	defaults?: FormValues;
	/**
	 * After a creation don't close, and go on with a change of what was created.
	 *
	 * It is for a record that has children: before it exists there is nowhere to put them, and the form
	 * goes on with a tab for them. `onSaved` isn't called at the creation then, as the form is still
	 * open; the screen learns of it at the closing, from `onClose(true)`.
	 */
	editAfterCreate?: boolean;
	/**
	 * The record is saved. What to open next is known by the place that opened the form, and not by it.
	 *
	 * What comes here is set by the way to the data: a form of an entity gives its record, and a form
	 * with a port what its `submit` returned. A saving with nothing changed sends nothing, and gives the
	 * record as it was read.
	 */
	onSaved?: (saved: TSaved) => void;
	/**
	 * The form is closed without saving. `changed` says whether anything inside it was changed: records
	 * of a list of children, a record created by a "+", a saving of its own.
	 *
	 * It is called in two ways. The form closes itself, by "Cancel" and `close()`. Or it was taken off
	 * the page before it could: the button "Back" closed the overlay by its address, or the preview it
	 * stands in was closed. In the second case it tells only what hasn't been told: a saving has already
	 * come through `onSaved`, and there is no need to read the data twice.
	 */
	onClose?: (changed: boolean) => void;
}

/**
 * There is **exactly one** way to the data: a hook of an entity, or a port of the project's own. Two
 * would be two answers to "where does it go".
 *
 * Most forms give `entity` and know nothing of a `port`. A port is for what has no collection of its
 * own: a foreign server, or an operation that creates several records by one request.
 */
export type UseEntityFormOptions<M extends AnyModel> = UseFormOptionsBase<M, InferEntity<M>> & {
	entity: UseEntityResult<M>;
	port?: never;
};

/** A form with a way of its own: what `submit` returns comes to `onSaved`. */
export type UsePortFormOptions<S extends FormSchemaSource, TSaved = unknown> = UseFormOptionsBase<
	S,
	TSaved
> & {
	entity?: never;
	port: FormDataPort<TSaved>;
};

export interface FieldBinding {
	field: ResolvedField;
	value: unknown;
	errorMessage?: string;
	disabled: boolean;
	onChange: (value: unknown) => void;
	onBlur: () => void;
}

export interface EntityFormApi {
	mode: "create" | "edit";
	fields: Record<string, ResolvedField>;
	values: FormValues;

	/** The record to change is being read. */
	isLoading: boolean;
	isLoaded: boolean;
	/** The record couldn't be read. An empty answer is this failure, and not an empty record. */
	loadFailed: boolean;
	/** Read the record once more, after a failure. */
	reload: () => void;

	isSubmitting: boolean;
	canSubmit: boolean;
	/**
	 * A person has entered something that isn't saved yet: there is something to lose at a closing.
	 * What the form put in itself (`setValue` with `byUser: false`) doesn't count.
	 */
	isDirty: boolean;

	/**
	 * A refusal that belongs to no field: the network, a permission, a failure of the server.
	 * `EntityFormShell` shows it above the buttons; a window of the project's own shows it itself.
	 */
	submitError: Error | null;
	/**
	 * How many times a saving has failed. It grows with every failure, and a layout learns of the
	 * **event** by it: to open the tab with an error, to put the focus.
	 */
	failedSaves: number;

	/**
	 * A field is registered when it is mounted: the values of a form are the fields of the model that
	 * are. `location` is the area of the layout, which a field takes from its context.
	 */
	register: (name: string, location?: string) => () => void;
	bind: (name: string) => FieldBinding;

	/**
	 * How many errors each area of the form has, in the order of the layout. `FormTabs` shows it on its
	 * tabs; a layout with steps or an accordion of its own takes it from here.
	 */
	errorCountByLocation: ReadonlyMap<string, number>;
	/** Write a value from the code, by the same way as a person does. */
	setValue: (name: string, value: unknown, options?: { byUser?: boolean }) => void;
	/** A person has changed the field by hand: a value that is counted mustn't go over it. */
	isUserEdited: (name: string) => boolean;

	submit: () => Promise<void>;
	/**
	 * Close without saving and without a question: it gives `onClose(hasChanges)`. A button "Cancel"
	 * needs `useLeaveForm`, which asks when there is something to lose.
	 */
	close: () => void;

	/** Child records were changed inside the form: their list says so. */
	notifyNestedChange: () => void;

	/**
	 * Something was changed inside the form while it was open: by its own saving, among its child
	 * records, or by a record created by a "+" of a select.
	 *
	 * It is one fact for all of these, as the screen behind the form has one question: whether to read
	 * its data again. Three children were added and the parent wasn't touched: nothing was saved, and
	 * `onSaved` wasn't called, but the record is another one. A customer was created by a "+", and the
	 * order was given up: the form is closed without saving, and the customer is there.
	 */
	hasChanges: boolean;
}

/* ================================
 * Small things
 * ================================ */

const NO_NAMES: ReadonlySet<string> = new Set();

function withName(names: ReadonlySet<string>, name: string): ReadonlySet<string> {
	return names.has(name) ? names : new Set(names).add(name);
}

function withoutName(names: ReadonlySet<string>, name: string): ReadonlySet<string> {
	if (!names.has(name)) return names;
	const rest = new Set(names);
	rest.delete(name);
	return rest;
}

/** The identifier of what was saved, to go on with a change of it. */
function idOf(saved: unknown): string | null {
	const id = (saved as { id?: unknown } | null | undefined)?.id;
	return typeof id === "string" ? id : null;
}

/* ================================
 * The hook
 * ================================ */

/**
 * The engine of a form of one record.
 *
 * It reads the record itself, when it is mounted: a form is mounted only when it is opened, so that
 * is the moment.
 */
export function useEntityForm<M extends AnyModel>(options: UseEntityFormOptions<M>): EntityFormApi;
export function useEntityForm<S extends FormSchemaSource, TSaved>(
	options: UsePortFormOptions<S, TSaved>,
): EntityFormApi;
export function useEntityForm(
	options: UseFormOptionsBase<FormSchemaSource, never> & {
		entity?: UseEntityResult<AnyModel>;
		port?: FormDataPort;
	},
): EntityFormApi {
	const { model, attributes, entity, port, defaults, onClose, editAfterCreate = false } = options;
	const onSaved = options.onSaved as ((saved: unknown) => void) | undefined;

	/** Created by this same form, which goes on with a change of it (`editAfterCreate`). */
	const [createdId, setCreatedId] = useState<string | null>(null);
	const entityId = options.entityId ?? createdId;
	const mode = entityId ? "edit" : "create";

	const fields = useMemo(() => resolveFields(model, attributes), [model, attributes]);
	const source = useFormSource(entity, port);
	const { load, send, forget, fieldErrors } = source;
	const textOf = useFieldErrorText();

	const [values, setValues] = useState<FormValues>(() =>
		entityId ? {} : seedForCreate(fields, defaults),
	);
	const [snapshot, setSnapshot] = useState<FormValues>(values);
	const [reading, setReading] = useState<"loading" | "ready" | "failed">(
		entityId ? "loading" : "ready",
	);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [failedSaves, setFailedSaves] = useState(0);

	/** The fields a person is done with: the form already says what is wrong in them. */
	const [checked, setChecked] = useState(NO_NAMES);
	/** A saving was tried: from now on an empty required field is an error. */
	const [wasSubmitted, setWasSubmitted] = useState(false);
	/** The fields changed since the server refused: its answer about them is out of date. */
	const [corrected, setCorrected] = useState(NO_NAMES);

	/**
	 * The latest values, not a render behind: two changes in one handler see each other, and a write of
	 * the same value is noticed at once.
	 */
	const valuesRef = useRef(values);

	/** The record that was read or saved: it goes to `onSaved` when there is nothing to change. */
	const recordRef = useRef<unknown>(null);

	/* --------------------------------
	 * What was changed inside
	 * -------------------------------- */

	const [hasChanges, setHasChanges] = useState(false);

	/**
	 * What of the changes has been told. A ref and not state: it is read by the closing and by leaving
	 * the page, at the moment of the event and not in a render.
	 *
	 * - `any` is `hasChanges`, not a render behind;
	 * - `unreported`: there is a change nobody has been told of. A saving goes through `onSaved`, and a
	 *   change among the children only at the closing;
	 * - `closed`: the form has closed itself, and leaving the page has nothing to tell.
	 */
	const changes = useRef({ any: false, unreported: false, closed: false });
	const onCloseRef = useRef(onClose);
	onCloseRef.current = onClose;

	const noteChange = useCallback((reported: boolean) => {
		changes.current.any = true;
		changes.current.unreported = !reported;
		setHasChanges(true);
	}, []);

	const notifyNestedChange = useCallback(() => noteChange(false), [noteChange]);

	const close = useCallback(() => {
		changes.current.closed = true;
		changes.current.unreported = false;
		onCloseRef.current?.(changes.current.any);
	}, []);

	// The form was taken off the page before it could close itself: the button "Back" closed the
	// overlay by its address, or the preview around it was closed. A change nobody was told of goes out
	// by the same `onClose`, and the screen behind reads its data again.
	useEffect(
		() => () => {
			if (!changes.current.closed && changes.current.unreported) onCloseRef.current?.(true);
		},
		[],
	);

	/**
	 * The registry of the mounted fields is state and not a ref: "has anything changed" and the count of
	 * errors by areas depend on it, and are drawn. A ref would be a render behind.
	 */
	const [registry, setRegistry] = useState<FieldRegistry>(() => new Map());

	// Whether a field was changed by hand stays in a ref: it is asked when a value is being counted. It
	// changes only together with the values, so `isDirty`, which depends on it, isn't behind either.
	const userEditedRef = useRef<Set<string>>(new Set());

	/* --------------------------------
	 * Reading, and the first values
	 * -------------------------------- */

	/**
	 * The fields and the defaults are read from a ref, and aren't dependencies of the effect.
	 *
	 * The first values are set when **the record** is another one, and not when a reference is:
	 * `defaults` is nearly always a literal, a new object at every render, and as a dependency it would
	 * run the effect again and wipe out what was entered.
	 */
	const seedSource = useRef({ fields, defaults });
	seedSource.current = { fields, defaults };

	const seed = useCallback((initial: FormValues) => {
		valuesRef.current = initial;
		userEditedRef.current = new Set();
		setValues(initial);
		setSnapshot(initial);
		setChecked(NO_NAMES);
		setCorrected(NO_NAMES);
		setWasSubmitted(false);
		setReading("ready");
	}, []);

	/**
	 * The number of a reading: the last call wins, and not the last answer.
	 *
	 * It can't be cancelled by the cleanup of the effect. In the strict mode of React an effect runs
	 * twice, and a flag of the first run would put out its answer for good, leaving the form empty. A
	 * number passes over an answer that is out of date, and takes the fresh one.
	 */
	const readNumber = useRef(0);

	const read = useCallback(
		async (id: string) => {
			const number = ++readNumber.current;
			setReading("loading");

			let loaded: unknown = null;
			try {
				loaded = await load(id);
			} catch (cause) {
				// The form tells the person; the reason is for the developer, whose code the port is.
				if (isDevelopment()) console.error("@verstat/forms: the record wasn't read.", cause);
			}

			// A newer call has overtaken this one: nobody needs this answer.
			if (readNumber.current !== number) return;

			// Nothing came: that is a failure of the reading, and not an empty record.
			if (!loaded) {
				setReading("failed");
				return;
			}

			recordRef.current = loaded;
			seed(seedFromEntity(seedSource.current.fields, loaded as Record<string, unknown>));
		},
		[load, seed],
	);

	/** The record the values are of now; `null` is a creation, which has them from the first render. */
	const seededFor = useRef<string | null>(null);

	useEffect(() => {
		if (entityId) {
			void read(entityId);
		} else if (seededFor.current !== null) {
			readNumber.current++;
			seed(seedForCreate(seedSource.current.fields, seedSource.current.defaults));
		}
		seededFor.current = entityId;
	}, [entityId, read, seed]);

	const reload = useCallback(() => {
		if (entityId) void read(entityId);
	}, [entityId, read]);

	/* --------------------------------
	 * The values
	 * -------------------------------- */

	const setValue = useCallback((name: string, value: unknown, options?: { byUser?: boolean }) => {
		const previous = valuesRef.current[name];
		// The same value is no change. A field of a number gives it every time the focus leaves, and the
		// answer of the server would go out without a correction.
		if (Object.is(previous, value) || (previous ?? null) === (value ?? null)) return;

		valuesRef.current = { ...valuesRef.current, [name]: value };
		setValues(valuesRef.current);
		if (options?.byUser !== false) userEditedRef.current.add(name);

		// An error of the server goes out at the first change of its own field; the others stay.
		setCorrected((names) => withName(names, name));

		// An empty field has begun to be filled in: it is too early to argue while a person types.
		if (isBlank(previous)) setChecked((names) => withoutName(names, name));
	}, []);

	const leaveField = useCallback((name: string) => {
		setChecked((names) => withName(names, name));
	}, []);

	/**
	 * The reference is stable on purpose: a value counted from another field is counted in an effect,
	 * and a function that is new at every render would run that effect at every render.
	 */
	const isUserEdited = useCallback((name: string) => userEditedRef.current.has(name), []);

	const register = useCallback((name: string, location?: string) => {
		setRegistry((prev) => addRegistration(prev, name, location));
		return () => {
			setRegistry((prev) => removeRegistration(prev, name));
		};
	}, []);

	/* --------------------------------
	 * The errors
	 * -------------------------------- */

	const saved = mode === "edit" ? snapshot : null;

	/**
	 * What to show under a field. The errors are **derived** from the values, and aren't kept: one that
	 * is corrected goes away, and one that is another gets another text.
	 *
	 * When they are shown: a wrong value after the person has left the field, an empty one after a
	 * saving was tried, the answer of the server at once. And at once a value that no longer suits
	 * because of another field: nobody has touched this one, and to wait would let a person press
	 * "Create" and be refused for what is already known.
	 */
	const errors = useMemo(() => {
		const issueOf = (name: string, field: ResolvedField): FieldIssue | undefined => {
			const own = checked.has(name) ? checkField({ model, field, values, saved }) : undefined;
			if (own && (wasSubmitted || own.code !== ValidationErrorCode.Required)) return own;
			if (!isSelectedOptionAllowed(field, values)) {
				return { code: ValidationErrorCode.InvalidOption };
			}
			return corrected.has(name) ? undefined : fieldErrors.get(name);
		};

		const texts = new Map<string, string>();
		for (const name of registry.keys()) {
			const field = fields[name];
			const issue = field && issueOf(name, field);
			if (issue) texts.set(name, textOf(issue, field));
		}
		return texts;
	}, [
		registry,
		fields,
		model,
		values,
		saved,
		checked,
		wasSubmitted,
		corrected,
		fieldErrors,
		textOf,
	]);

	const errorCountByLocation = useMemo(
		() => countErrorsByLocation(registry, (name) => errors.get(name)),
		[registry, errors],
	);

	/**
	 * The refusal **above the buttons**: only one that isn't laid out by fields.
	 *
	 * It is decided by **whether the red has got onto the screen**, and not by the code. An answer about
	 * a field that this layout doesn't have would otherwise vanish, which is worse than a double.
	 */
	const submitError = useMemo(() => {
		if (!source.error) return null;
		const shownSomewhere = [...fieldErrors.keys()].some((name) => registry.has(name));
		return shownSomewhere ? null : source.error;
	}, [source.error, fieldErrors, registry]);

	/* --------------------------------
	 * Binding to a control
	 * -------------------------------- */

	const isReady = reading === "ready";

	const bind = useCallback(
		(name: string): FieldBinding => {
			const field = fields[name];
			if (!field) throw new Error(unknownFieldMessage(model, name));

			// The list is narrowed here, and not in the control or the layout: they know nothing of the
			// links between the fields. The field is replaced only when there is something to narrow.
			const options = allowedOptions(field, values);
			const variants = field.attribute.source;
			const narrowed =
				variants?.kind === "enum" && options.length !== variants.options.length
					? { ...field, attribute: { ...field.attribute, source: { ...variants, options } } }
					: field;

			return {
				field: narrowed,
				value: values[name],
				errorMessage: errors.get(name),
				// A field that waits for another one is closed like any other: a person sees no difference.
				disabled: isSubmitting || !isReady || Boolean(field.attribute.disabledWhen?.(values)),
				onChange: (value) => setValue(name, value),
				onBlur: () => leaveField(name),
			};
		},
		[model, fields, values, errors, isSubmitting, isReady, setValue, leaveField],
	);

	/* --------------------------------
	 * Saving
	 * -------------------------------- */

	const isDirty = useMemo(
		() =>
			changedFields(values, snapshot, fields, registry.keys()).some((name) =>
				userEditedRef.current.has(name),
			),
		[values, snapshot, fields, registry],
	);

	/** A saving is on its way, not a render behind: a second press comes before the render does. */
	const sendingRef = useRef(false);

	const submit = useCallback(async () => {
		if (sendingRef.current || !isReady) return;

		// Everything that is mounted is checked: until now a field nobody touched wasn't red.
		const mounted = [...registry.keys()].flatMap((name) => fields[name] ?? []);
		const names = mounted.map((field) => field.name);
		forget();
		setCorrected(NO_NAMES);
		setChecked(new Set(names));
		setWasSubmitted(true);

		if (mounted.some((field) => checkField({ model, field, values, saved }))) {
			setFailedSaves((count) => count + 1);
			return;
		}

		const body =
			mode === "create"
				? buildCreateBody(values, fields, names)
				: buildPatchBody(values, snapshot, fields, names);

		// Nothing to change is no reason to ask the server: a saving without a change costs nothing. It
		// isn't noted as a change either: nothing has changed, and there is nothing to read again.
		if (mode === "edit" && Object.keys(body).length === 0) {
			onSaved?.(recordRef.current);
			return;
		}

		sendingRef.current = true;
		setIsSubmitting(true);
		try {
			const result = await send(body, { mode, entityId });
			// A failure stays in the form: its reason is at the fields already, or above the buttons.
			if (!result) {
				setFailedSaves((count) => count + 1);
				return;
			}

			recordRef.current = result.saved;
			setSnapshot(values);
			setChecked(NO_NAMES);
			setWasSubmitted(false);

			const newId = mode === "create" && editAfterCreate ? idOf(result.saved) : null;
			noteChange(newId === null);
			if (newId === null) onSaved?.(result.saved);
			else setCreatedId(newId);
		} finally {
			sendingRef.current = false;
			setIsSubmitting(false);
		}
	}, [
		isReady,
		registry,
		fields,
		forget,
		model,
		values,
		saved,
		mode,
		snapshot,
		send,
		entityId,
		editAfterCreate,
		onSaved,
		noteChange,
	]);

	/* --------------------------------
	 * What the hook gives
	 * -------------------------------- */

	return {
		mode,
		fields,
		values,

		isLoading: reading === "loading",
		isLoaded: isReady,
		loadFailed: reading === "failed",
		reload,

		isSubmitting,
		canSubmit: isReady && !isSubmitting,
		isDirty,
		submitError,
		failedSaves,

		register,
		bind,
		errorCountByLocation,
		setValue,
		isUserEdited,

		submit,
		close,

		notifyNestedChange,
		hasChanges,
	};
}
