import { useTranslation } from "@verstat/i18n";
import { EmptyState, FormShell, type FormShellProps } from "@verstat/ui";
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
 * - the question before leaving, when something entered would be lost;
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

	return (
		<FormShell
			{...shell}
			open={open}
			onClose={() => void leave()}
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
				// What is sent can't be called back: the server saves it, whatever is pressed.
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
					<div className="space-y-6 pt-2">{children}</div>
				)}
			</FormProvider>
		</FormShell>
	);
}
