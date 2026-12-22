import { cn, useFormField } from "@verstat/ui";

export interface FileInputProps {
	/** An identifier of its own; without it, the identifier of the field comes from `FormField`. */
	id?: string;
	/** Which files to offer: the attribute `accept` of the input. */
	accept?: string;
	/** Disabled. Without the prop, the `FormField` above the control decides. */
	disabled?: boolean;
}

/**
 * A field that picks a file: a control of the stand's own, as the kit has none.
 *
 * It draws no label, no hint and no text of an error: the `FormField` around it gives them. From
 * `useFormField()` the control takes four things: `id` (the label finds the field by it),
 * `helperId` (the link to the text under the field), `hasError` and `disabled`. Without
 * `FormField` the hook returns `null`, and the control works on its own.
 */
export function FileInput({ id, accept, disabled }: FileInputProps): React.ReactElement {
	const field = useFormField();
	const isDisabled = disabled ?? field?.disabled ?? false;
	const hasError = field?.hasError ?? false;

	return (
		<input
			type="file"
			id={id ?? field?.id}
			accept={accept}
			disabled={isDisabled}
			aria-invalid={hasError || undefined}
			aria-describedby={field?.helperId}
			className={cn(
				"block w-full rounded-control border border-outline bg-transparent p-1.5",
				"text-sm text-on-surface-variant transition-shadow",
				"file:mr-3 file:cursor-pointer file:rounded-control file:border-0 file:px-3 file:py-1.5",
				"file:bg-secondary-container file:font-medium file:text-on-secondary-container file:text-sm",
				"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
				// An error is a ring: the color of the border doesn't change by a utility here.
				hasError && "ring-2 ring-error",
				isDisabled && "cursor-not-allowed opacity-50 file:cursor-not-allowed",
			)}
		/>
	);
}
