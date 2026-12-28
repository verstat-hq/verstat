import { useTranslation } from "@verstat/i18n";
import { EmptyState, FormShell, type FormShellProps, useLayoutMode } from "@verstat/ui";
import { useEffect, useRef } from "react";
import { FormProvider } from "./Field.js";
import type { EntityFormApi } from "./use-entity-form.js";
import { useLeaveForm } from "./use-leave-form.js";

export interface EntityFormShellProps
	extends Pick<FormShellProps, "title" | "modalSize" | "onExited"> {
	/** The form, from `useEntityForm`. */
	form: EntityFormApi;
	/** Whether the window is open: its life belongs to whoever opens it (`useOverlayState`). */
	open?: boolean;
	/** The label of the main button; "Create" or "Save" without it, by what the form does. */
	saveLabel?: string;
	/** The layout: sections and `<Field>`. The window puts the space between the sections itself. */
	children: React.ReactNode;
}

/**
 * The window of a form of a record: a modal on a wide screen, a sheet on a phone.
 *
 * What all such forms have in common is here, and the layout is left with the fields:
 *
 * - the buttons "Save" and "Cancel", the waiting, the refusal of the server above them;
 * - the ways out: Esc, a press outside and a swipe do what "Cancel" does. A form with nothing to lose
 *   closes, and one with something entered asks first;
 * - a record that is being read: a skeleton in place of each field, and then the focus in the first one;
 * - a record that couldn't be read: words about it and "Try again", in place of the fields.
 *
 * ```tsx
 * const form = useEntityForm({ model, attributes, entity, entityId, onSaved, onClose });
 *
 * <EntityFormShell form={form} open={open} onExited={onExited} title={title}>
 * 	<FormSection columns={2}>
 * 		<Field name="firstName" />
 * 		<Field name="phone" />
 * 	</FormSection>
 * </EntityFormShell>
 * ```
 */
export function EntityFormShell({
	form,
	open = true,
	saveLabel,
	children,
	...shell
}: EntityFormShellProps): React.ReactElement {
	const { t } = useTranslation("forms");
	const leave = useLeaveForm(form);
	const fieldsRef = useRef<HTMLDivElement>(null);
	useFocusWhenRead(form.isLoading, fieldsRef);

	return (
		<FormShell
			{...shell}
			open={open}
			// The form asks by itself when there is something to lose, so nothing here has to be barred. There
			// is no cross: "Cancel" is in sight.
			persistent={false}
			showCloseButton={false}
			onClose={() => {
				// What is sent can't be called back: the server saves it, whatever is pressed.
				if (!form.isSubmitting) void leave();
			}}
			error={form.submitError}
			primaryAction={
				// There is nothing to save: the record wasn't read, and no field is on the screen.
				form.loadFailed
					? undefined
					: {
							label: saveLabel ?? (form.mode === "edit" ? t("shell.save") : t("shell.create")),
							onClick: () => void form.submit(),
							loading: form.isSubmitting,
							disabled: !form.canSubmit,
						}
			}
			secondaryAction={{
				label: t("ui:cancel"),
				onClick: () => void leave(),
				disabled: form.isSubmitting,
			}}
		>
			<FormProvider form={form}>
				{form.loadFailed ? (
					<EmptyState
						tone="error"
						size="sm"
						title={t("shell.loadFailed")}
						action={{ label: t("shell.retry"), onClick: form.reload }}
					/>
				) : (
					<div ref={fieldsRef} className="space-y-6 pt-2">
						{children}
					</div>
				)}
			</FormProvider>
		</FormShell>
	);
}

/** The fields that are filled in: not the tabs of a form, nor the buttons beside a field. */
const FIELDS = 'input:not(:disabled), textarea:not(:disabled), [role="combobox"]:not(:disabled)';

/**
 * Puts the focus into the first field once the record has come. A window takes the focus when it opens,
 * and there is no field to give it to yet: it stays on "Cancel", where Enter closes the form.
 *
 * Not on a phone: a field in focus raises the keyboard over the sheet, before a person has read it.
 */
function useFocusWhenRead(isLoading: boolean, box: React.RefObject<HTMLElement | null>): void {
	const isMobile = useLayoutMode() === "mobile";
	const wasLoading = useRef(isLoading);

	useEffect(() => {
		const hasCome = wasLoading.current && !isLoading;
		wasLoading.current = isLoading;
		if (!hasCome || isMobile) return;

		// Somebody else may hold the focus by now, such as a window over this one.
		const window = box.current?.closest('[role="dialog"]');
		if (!window?.contains(document.activeElement) && document.activeElement !== document.body)
			return;
		const fields = box.current?.querySelectorAll<HTMLElement>(FIELDS) ?? [];
		for (const field of fields) {
			if (field.closest("[hidden], details:not([open])")) continue;
			field.focus();
			return;
		}
	}, [isLoading, isMobile, box]);
}
