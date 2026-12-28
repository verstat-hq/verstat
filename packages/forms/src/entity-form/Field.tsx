import { useTranslation } from "@verstat/i18n";
import { cn, focusFirstErrorIn } from "@verstat/ui";
import { createContext, useContext, useEffect, useRef } from "react";
import { ControlKind } from "./control-kind.js";
import { renderControl } from "./control-registry.js";
import { type FieldSettings, FieldSkeleton } from "./FieldSkeleton.js";
import { useFormArea } from "./FormArea.js";
import { isAskedAtCreate } from "./resolve-fields.js";
import type { EntityFormApi } from "./use-entity-form.js";

/* ================================
 * The context of a form
 * ================================ */

const FormContext = createContext<EntityFormApi | null>(null);

export interface FormProviderProps {
	form: EntityFormApi;
	children: React.ReactNode;
}

/**
 * The form of everything under it: each `<Field>` takes its value and its error from there.
 *
 * When a saving fails, the focus goes into the first field with an error: a person sees where, and
 * not only what. While the record is being read, a screen reader hears it once, and the fields show a
 * skeleton. The wrapper doesn't touch the layout: `display: contents` makes no box.
 */
export function FormProvider({ form, children }: FormProviderProps): React.ReactElement {
	const { t } = useTranslation("ui");
	const rootRef = useRef<HTMLDivElement>(null);
	const { failedSaves } = form;

	// After the drawing: before it the field isn't marked yet, and its tab is closed.
	useEffect(() => {
		if (failedSaves > 0 && rootRef.current) focusFirstErrorIn(rootRef.current);
	}, [failedSaves]);

	return (
		<FormContext.Provider value={form}>
			<div ref={rootRef} className="contents">
				<span role="status" className="sr-only">
					{form.isLoading ? t("select.loading") : ""}
				</span>
				{children}
			</div>
		</FormContext.Provider>
	);
}

/**
 * The form, from anywhere under it: a section reads the values for a field that depends on them, and
 * a list of child records says that something has changed.
 */
export function useEntityFormContext(): EntityFormApi {
	const form = useContext(FormContext);
	if (!form) {
		throw new Error("@verstat/forms: a part of a form is used outside <FormProvider>.");
	}
	return form;
}

/**
 * The form around, if there is one. For what lives both in a form and outside: a select with a "+"
 * stands in a form and in a panel of filters, and a record it creates marks only the form around it.
 */
export function useOptionalEntityFormContext(): EntityFormApi | null {
	return useContext(FormContext);
}

/* ================================
 * A field
 * ================================ */

export interface FieldProps {
	/** The name of the field in the model, and the address of its value: there are no paths */
	name: string;
	/** The props of its control, for this one place. They go over those of the attribute. */
	[prop: string]: unknown;
}

/**
 * A field of a form: the layout says **where** it stands, and the field takes the rest itself.
 *
 * Its rules come from the model, its label and its control from the attributes, its value and its
 * error from the form. Whether it is asked for at a creation isn't the business of the layout either:
 * it writes `<Field name="comment" />` for both, and `inCreate: false` of the attribute is carried
 * out here.
 */
export function Field({ name, ...extra }: FieldProps): React.ReactElement | null {
	const form = useEntityFormContext();
	const location = useFormArea();

	// The field isn't in the model: that can't pass in silence, and `bind` below throws, with its name.
	const declared = form.fields[name];
	const isAsked = form.mode !== "create" || !declared || isAskedAtCreate(declared);

	// The registration: the values of a form are the fields of the model that are mounted. A field that
	// a condition has hidden leaves the request too.
	//
	// It depends on `form.register`, and not on `form`: the object of a form is new at every render, and
	// the effect would register the field over and over.
	const { register } = form;
	useEffect(() => {
		if (!isAsked) return;
		return register(name, location);
	}, [isAsked, register, name, location]);

	if (!isAsked) return null;

	const binding = form.bind(name);
	const { field } = binding;
	const settings: FieldSettings = { ...field.attribute.controlProps, ...extra };
	const isReading = form.isLoading;

	return (
		<>
			{/* A select of records is on the page while the record is read, only out of sight: it reads its
			    list at the same time, and not after it. */}
			{(!isReading || field.control === ControlKind.EntitySelect) &&
				renderControl({
					field,
					value: binding.value,
					onChange: binding.onChange,
					onBlur: binding.onBlur,
					errorMessage: binding.errorMessage,
					disabled: binding.disabled,
					extra: isReading
						? { ...extra, containerClassName: cn(settings.containerClassName, "hidden") }
						: extra,
				})}
			{/* After the control: a layout with `space-y` gives no gap after the last one. */}
			{isReading && <FieldSkeleton field={field} settings={settings} />}
		</>
	);
}
